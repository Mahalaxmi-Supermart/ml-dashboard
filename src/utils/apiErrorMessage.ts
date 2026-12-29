import axios from 'axios'

/** The API's error message, including the first field error from validation. */
export function apiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const e = (err.response?.data as { error?: { message?: string; fields?: { message?: string }[] } })?.error
    const field = e?.fields?.[0]?.message
    if (field) return field
    if (e?.message) return e.message
    return err.message || 'Request failed'
  }
  return err instanceof Error ? err.message : 'Request failed'
}
