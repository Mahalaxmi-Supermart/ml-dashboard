import type { EssentialProduct } from '../../pages/dailyEssentials/dailyEssentialsTypes'
import dashboardAxiosInstance from '../../services/dashboardAxiosInstance'
import { productImageUrl } from './productsService'

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null
}

function toPrice(v: unknown): number | null {
  const n = typeof v === 'number' ? v : typeof v === 'string' ? Number.parseFloat(v) : NaN
  return Number.isFinite(n) ? n : null
}

function mapProduct(raw: unknown): EssentialProduct {
  const p = isRecord(raw) ? raw : {}
  const variants = Array.isArray(p.variants) ? p.variants.filter(isRecord) : []
  const prices = variants.map((v) => toPrice(v.selling_price)).filter((n): n is number => n !== null)
  return {
    id: typeof p.id === 'number' ? p.id : 0,
    name: typeof p.name === 'string' ? p.name : '—',
    brand: typeof p.brand === 'string' ? p.brand : '',
    imageUrl: productImageUrl(p) ?? null,
    minPrice: prices.length ? Math.min(...prices) : null,
    maxPrice: prices.length ? Math.max(...prices) : null,
    variantCount: variants.length,
    enabled: p.status === 1,
    dailyEssential: p.daily_essential === true,
  }
}

async function listProducts(params: Record<string, string | number | boolean>): Promise<EssentialProduct[]> {
  const { data } = await dashboardAxiosInstance.get<unknown>('/products/', { params })
  const d = isRecord(data) ? data.data : null
  return isRecord(d) && Array.isArray(d.products) ? d.products.map(mapProduct) : []
}

/** Everything in Daily Essentials, in the order the app shows it. */
export function fetchDailyEssentials(): Promise<EssentialProduct[]> {
  return listProducts({
    daily_essential: true,
    sort_by: 'daily_essential_at',
    sort_order: 'asc',
    page_size: 200,
  })
}

/** Products matching `term` that aren't in Daily Essentials yet. */
export function searchProductsToAdd(term: string): Promise<EssentialProduct[]> {
  return listProducts({ search: term, daily_essential: false, sort_by: 'name', sort_order: 'asc', page_size: 25 })
}

export async function setDailyEssential(productId: number, on: boolean): Promise<void> {
  await dashboardAxiosInstance.put<unknown>(`/products/${productId}/`, { daily_essential: on })
}
