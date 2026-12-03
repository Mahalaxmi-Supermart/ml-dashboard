import type { AsyncState } from '../../types/common'

export interface LoginCredentials {
  email: string
  password: string
}

/** Tokens returned inside the API `data` object. */
export interface LoginResponse {
  accessToken: string
  refreshToken: string
}

export interface LoginMeta {
  version: number
  timestamp: string
}

/** Raw login API JSON body. */
export interface LoginApiEnvelope {
  data: LoginResponse
  meta: LoginMeta
}

export interface UserRole {
  id: number
  name: string
}

/** Signed-in user from GET /user-profile/. */
export interface UserProfile {
  id: number
  email_id: string
  first_name: string | null
  last_name: string | null
  roles: UserRole[]
}

/** roles.name of delivery partners (ml-dashboard-backend src/consts/role.py). */
export const DELIVERY_AGENT_ROLE_NAME = 'DeliveryAgent'

/** Users whose only role is DeliveryAgent get the deliveries view; the backend blocks the rest. */
export function isDeliveryPartnerOnly(profile: UserProfile): boolean {
  return (
    profile.roles.length > 0 && profile.roles.every((r) => r.name === DELIVERY_AGENT_ROLE_NAME)
  )
}

export interface AuthState {
  authToken: string | null
  refreshToken: string | null
  login: AsyncState<LoginResponse | null>
  profile: AsyncState<UserProfile | null>
}
