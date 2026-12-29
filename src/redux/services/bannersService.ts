import axios from 'axios'
import type { Banner, BannerUpsertPayload } from '../../pages/banners/bannersTypes'
import dashboardAxiosInstance from '../../services/dashboardAxiosInstance'

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null
}

const str = (v: unknown): string | null => (typeof v === 'string' ? v : null)
const num = (v: unknown): number | null => (typeof v === 'number' ? v : null)

function mapDtoToBanner(raw: unknown): Banner {
  const r = isRecord(raw) ? raw : {}
  return {
    id: num(r.id) ?? 0,
    title: str(r.title) ?? '—',
    subtitle: str(r.subtitle),
    button_text: str(r.button_text),
    image_url: str(r.image_url),
    background_color: str(r.background_color) ?? '#1E3C72',
    category_id: num(r.category_id),
    display_order: num(r.display_order) ?? 1,
    starts_at: str(r.starts_at),
    ends_at: str(r.ends_at),
    status: num(r.status) ?? 1,
    created_at: str(r.created_at) ?? '',
    updated_at: str(r.updated_at) ?? '',
  }
}

function bannerFrom(body: unknown): Banner {
  const d = isRecord(body) ? body.data : null
  if (isRecord(d) && isRecord(d.banner)) return mapDtoToBanner(d.banner)
  throw new Error('Invalid response')
}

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

export async function fetchBannersList(): Promise<Banner[]> {
  const { data } = await dashboardAxiosInstance.get<unknown>('/banners/')
  const d = isRecord(data) ? data.data : null
  return isRecord(d) && Array.isArray(d.banners) ? d.banners.map(mapDtoToBanner) : []
}

export async function fetchBannerById(id: number): Promise<Banner> {
  const { data } = await dashboardAxiosInstance.get<unknown>(`/banners/${id}/`)
  return bannerFrom(data)
}

export async function createBanner(body: BannerUpsertPayload): Promise<Banner> {
  const { data } = await dashboardAxiosInstance.post<unknown>('/banners/', body)
  return bannerFrom(data)
}

export async function updateBanner(id: number, body: Partial<BannerUpsertPayload>): Promise<Banner> {
  const { data } = await dashboardAxiosInstance.put<unknown>(`/banners/${id}/`, body)
  return bannerFrom(data)
}

export async function deleteBanner(id: number): Promise<void> {
  await dashboardAxiosInstance.delete<unknown>(`/banners/${id}/`)
}
