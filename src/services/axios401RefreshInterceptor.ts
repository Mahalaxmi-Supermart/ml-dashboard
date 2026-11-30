import type { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios'
import axios, { AxiosHeaders } from 'axios'
import { config } from '../config'
import {
  AUTH_REFRESH_TOKEN_STORAGE_KEY,
  AUTH_TOKEN_STORAGE_KEY,
} from '../constants/authStorage'
import { loginSuccess, logout } from '../redux/reducers/authSlice'
import type { LoginApiEnvelope, LoginResponse } from '../pages/login/loginTypes'

type RequestWithRetry = InternalAxiosRequestConfig & { _retry?: boolean }

const authBareClient = axios.create({
  baseURL: config.authApiBaseUrl,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

let refreshPromise: Promise<LoginResponse> | null = null

function parseTokenEnvelope(envelope: LoginApiEnvelope | undefined): LoginResponse {
  const inner = envelope?.data
  if (
    !inner ||
    typeof inner.accessToken !== 'string' ||
    typeof inner.refreshToken !== 'string'
  ) {
    throw new Error('Invalid response: missing tokens')
  }
  return {
    accessToken: inner.accessToken,
    refreshToken: inner.refreshToken,
  }
}

async function getStore() {
  const { store } = await import('../app/store')
  return store
}

async function readRefreshToken(): Promise<string | null> {
  try {
    const fromStorage = localStorage.getItem(AUTH_REFRESH_TOKEN_STORAGE_KEY)?.trim()
    if (fromStorage) return fromStorage
  } catch {
    // ignore storage errors
  }
  try {
    const store = await getStore()
    return store.getState().auth.refreshToken?.trim() ?? null
  } catch {
    return null
  }
}

function setAuthorizationHeader(cfg: InternalAxiosRequestConfig, accessToken: string): void {
  const value = `Bearer ${accessToken}`
  if (!cfg.headers) {
    cfg.headers = new AxiosHeaders()
  }
  if (cfg.headers instanceof AxiosHeaders) {
    cfg.headers.set('Authorization', value)
  } else {
    ;(cfg.headers as Record<string, unknown>).Authorization = value
  }
}

/**
 * Refreshes tokens via the auth API. Coalesces concurrent callers into one request.
 * Updates localStorage and Redux on success.
 *
 * Logout is dispatched only on "hard" auth failure — when the refresh endpoint
 * explicitly rejects the token with a 4xx response (token expired / invalid).
 * Network errors, CORS blocks, and 5xx responses are treated as transient: we
 * throw without touching auth state so the user stays logged in and can retry.
 */
export function refreshAccessToken(): Promise<LoginResponse> {
  if (!refreshPromise) {
    refreshPromise = (async (): Promise<LoginResponse> => {
      const refreshToken = await readRefreshToken()
      if (!refreshToken) {
        const store = await getStore()
        store.dispatch(logout())
        throw new Error('No refresh token available')
      }

      let response: LoginApiEnvelope
      try {
        const { data } = await authBareClient.post<LoginApiEnvelope>('/auth/refresh-token', {
          refreshToken,
        })
        response = data
      } catch (err: unknown) {
        // 4xx from the refresh endpoint means the token is genuinely invalid — log out.
        // Anything else (network error, 5xx, CORS block) is transient — preserve session.
        const status = axios.isAxiosError(err) ? (err.response?.status ?? err.status) : undefined
        if (typeof status === 'number' && status >= 400 && status < 500) {
          const store = await getStore()
          store.dispatch(logout())
          throw new Error('Refresh token rejected by server')
        }
        throw new Error('Refresh token request failed (transient)')
      }

      let tokens: LoginResponse
      try {
        tokens = parseTokenEnvelope(response)
      } catch {
        // Malformed response — treat as transient, do not log out
        throw new Error('Refresh token response malformed')
      }

      try {
        localStorage.setItem(AUTH_TOKEN_STORAGE_KEY, tokens.accessToken)
        localStorage.setItem(AUTH_REFRESH_TOKEN_STORAGE_KEY, tokens.refreshToken)
      } catch {
        // ignore storage errors
      }
      const store = await getStore()
      store.dispatch(loginSuccess(tokens))
      return tokens
    })().finally(() => {
      refreshPromise = null
    })
  }
  return refreshPromise
}

function isAuthBypass401Url(configReq: InternalAxiosRequestConfig): boolean {
  const raw = (configReq.url ?? '').split('?')[0] ?? ''
  let path = raw.replace(/\/+$/, '') || ''
  if (path.includes('://')) {
    try {
      path = new URL(path).pathname.replace(/\/+$/, '') || ''
    } catch {
      // keep path as-is
    }
  }
  return path.endsWith('/auth/login') || path.endsWith('/auth/refresh-token')
}

/** Prefer response status; fall back to AxiosError.status or raw XHR (some errors omit `response`). */
function resolveHttpStatus(error: AxiosError): number | undefined {
  if (error.response?.status != null) {
    const n = Number(error.response.status)
    if (!Number.isNaN(n) && n > 0) return n
  }
  if (error.status != null) {
    const n = Number(error.status)
    if (!Number.isNaN(n) && n > 0) return n
  }
  const req = error.request as XMLHttpRequest | undefined
  if (req && typeof req.status === 'number' && req.status > 0) return req.status
  return undefined
}

function requestHadBearerAuth(cfg: InternalAxiosRequestConfig | undefined): boolean {
  if (!cfg?.headers) return false
  if (cfg.headers instanceof AxiosHeaders) {
    const v = cfg.headers.get('Authorization')
    return typeof v === 'string' && v.startsWith('Bearer ')
  }
  const raw = (cfg.headers as Record<string, unknown>).Authorization
  return typeof raw === 'string' && raw.startsWith('Bearer ')
}

/**
 * 401 always; 403 only when a Bearer token was sent (some APIs return 403 for expired JWT).
 */
function shouldAttemptTokenRefresh(error: AxiosError): boolean {
  const status = resolveHttpStatus(error)
  if (status === 401) return true
  if (status === 403) return requestHadBearerAuth(resolveFailedRequestConfig(error))
  return false
}

/** Treat as axios error if flagged, even when `axios.isAxiosError` is false (duplicate-module edge case). */
function asAxiosRefreshableAuthError(error: unknown): AxiosError | null {
  if (!error || typeof error !== 'object') return null
  const flagged =
    axios.isAxiosError(error) || (error as { isAxiosError?: boolean }).isAxiosError === true
  if (!flagged) return null
  const ax = error as AxiosError
  return shouldAttemptTokenRefresh(ax) ? ax : null
}

function resolveFailedRequestConfig(error: AxiosError): InternalAxiosRequestConfig | undefined {
  return error.config ?? error.response?.config
}

/**
 * On 401, refresh tokens once and retry the original request with the new access token.
 */
export function attach401TokenRefresh(client: AxiosInstance): void {
  client.interceptors.response.use(
    (response) => response,
    async (error: unknown) => {
      const ax = asAxiosRefreshableAuthError(error)
      if (!ax) {
        return Promise.reject(error)
      }

      const originalRequest = resolveFailedRequestConfig(ax) as RequestWithRetry | undefined

      if (originalRequest && isAuthBypass401Url(originalRequest)) {
        return Promise.reject(error)
      }

      if (!originalRequest) {
        try {
          await refreshAccessToken()
        } catch {
          // refreshAccessToken already dispatched logout on failure
        }
        return Promise.reject(error)
      }

      if (originalRequest._retry) {
        return Promise.reject(error)
      }
      originalRequest._retry = true

      try {
        const tokens = await refreshAccessToken()
        setAuthorizationHeader(originalRequest, tokens.accessToken)
        return client.request(originalRequest)
      } catch {
        return Promise.reject(error)
      }
    },
  )
}
