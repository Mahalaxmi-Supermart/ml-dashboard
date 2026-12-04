import type {
  LoginApiEnvelope,
  LoginCredentials,
  LoginResponse,
  UserProfile,
  UserRole,
} from '../../pages/login/loginTypes'
import axiosInstance from '../../services/axiosInstance'
import dashboardAxiosInstance from '../../services/dashboardAxiosInstance'

export async function loginApi(credentials: LoginCredentials): Promise<LoginResponse> {
  const { data: envelope } = await axiosInstance.post<LoginApiEnvelope>('/auth/login', credentials)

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

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null
}

function parseRole(raw: unknown): UserRole | null {
  if (!isRecord(raw) || typeof raw.id !== 'number' || typeof raw.name !== 'string') return null
  return { id: raw.id, name: raw.name }
}

export async function fetchProfile(): Promise<UserProfile> {
  const { data: body } = await dashboardAxiosInstance.get<unknown>('/user-profile/')
  const profile = isRecord(body) && isRecord(body.data) ? body.data.profile : null
  const user = isRecord(profile) ? profile.user : null
  if (!isRecord(profile) || !isRecord(user) || typeof user.id !== 'number') {
    throw new Error('Invalid response: missing profile')
  }
  return {
    id: user.id,
    email_id: typeof user.email_id === 'string' ? user.email_id : '',
    first_name: typeof user.first_name === 'string' ? user.first_name : null,
    last_name: typeof user.last_name === 'string' ? user.last_name : null,
    roles: Array.isArray(profile.roles)
      ? profile.roles.map(parseRole).filter((r): r is UserRole => r != null)
      : [],
  }
}
