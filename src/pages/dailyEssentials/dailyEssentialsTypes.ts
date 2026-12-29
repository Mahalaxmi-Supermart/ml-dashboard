import type { AsyncState } from '../../types/common'

/** A product as the Daily Essentials page shows it. */
export interface EssentialProduct {
  id: number
  name: string
  brand: string
  imageUrl: string | null
  /** Lowest and highest selling price across its variants. */
  minPrice: number | null
  maxPrice: number | null
  variantCount: number
  enabled: boolean
  dailyEssential: boolean
}

export interface DailyEssentialsState {
  /** Products in the app's Daily Essentials, in the order they were added. */
  list: AsyncState<EssentialProduct[]>
  /** Search results for products to add. */
  search: AsyncState<EssentialProduct[]>
  /** Product ids being added or removed right now. */
  toggling: number[]
  toggleError: string | null
}
