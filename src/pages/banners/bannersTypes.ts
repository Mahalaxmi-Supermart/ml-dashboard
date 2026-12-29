import type { AsyncState } from '../../types/common'

/** Shape returned by `GET /banners/` */
export interface Banner {
  id: number
  title: string
  subtitle: string | null
  button_text: string | null
  image_url: string | null
  background_color: string
  category_id: number | null
  display_order: number
  starts_at: string | null
  ends_at: string | null
  status: number
  created_at: string
  updated_at: string
}

/** API body for create / update. Null clears an optional field. */
export interface BannerUpsertPayload {
  title: string
  subtitle: string | null
  button_text: string | null
  image_url: string | null
  background_color: string
  category_id: number | null
  display_order: number
  starts_at: string | null
  ends_at: string | null
  status: number
}

export interface BannerFormValues {
  title: string
  subtitle: string
  button_text: string
  image_url: string
  background_color: string
  /** Category id as a string; '' for none */
  category_id: string
  display_order: string
  /** `datetime-local` values in the browser's time zone; '' for none */
  starts_at: string
  ends_at: string
  active: boolean
}

export const DEFAULT_BANNER_COLOR = '#1E3C72'

export const emptyBannerFormValues: BannerFormValues = {
  title: '',
  subtitle: '',
  button_text: 'Shop Now',
  image_url: '',
  background_color: DEFAULT_BANNER_COLOR,
  category_id: '',
  display_order: '1',
  starts_at: '',
  ends_at: '',
  active: true,
}

/** ISO timestamp -> value for a `datetime-local` input (local time). */
export function isoToLocalInput(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

function localInputToIso(value: string): string | null {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

const orNull = (s: string) => (s.trim() ? s.trim() : null)

export function bannerToFormValues(b: Banner): BannerFormValues {
  return {
    title: b.title,
    subtitle: b.subtitle ?? '',
    button_text: b.button_text ?? '',
    image_url: b.image_url ?? '',
    background_color: b.background_color,
    category_id: b.category_id ? String(b.category_id) : '',
    display_order: String(b.display_order),
    starts_at: isoToLocalInput(b.starts_at),
    ends_at: isoToLocalInput(b.ends_at),
    active: b.status === 1,
  }
}

export function bannerFormValuesToPayload(v: BannerFormValues): BannerUpsertPayload {
  const order = Number.parseInt(v.display_order, 10)
  const category = Number.parseInt(v.category_id, 10)
  return {
    title: v.title.trim(),
    subtitle: orNull(v.subtitle),
    button_text: orNull(v.button_text),
    image_url: orNull(v.image_url),
    background_color: v.background_color.toUpperCase(),
    category_id: Number.isNaN(category) ? null : category,
    display_order: Number.isNaN(order) ? 1 : order,
    starts_at: localInputToIso(v.starts_at),
    ends_at: localInputToIso(v.ends_at),
    status: v.active ? 1 : 2,
  }
}

export type BannerSchedule = 'live' | 'scheduled' | 'ended' | 'off'

/** Whether the app shows the banner right now, and if not, why. */
export function bannerSchedule(b: Banner, now = Date.now()): BannerSchedule {
  if (b.status !== 1) return 'off'
  if (b.starts_at && new Date(b.starts_at).getTime() > now) return 'scheduled'
  if (b.ends_at && new Date(b.ends_at).getTime() <= now) return 'ended'
  return 'live'
}

export interface BannersState {
  bannersList: AsyncState<Banner[]>
  selectedBanner: AsyncState<Banner | null>
  /** Create, edit and enable/disable all save through this one. */
  saveBanner: AsyncState<Banner | null>
  deleteBanner: AsyncState<number | null>
}
