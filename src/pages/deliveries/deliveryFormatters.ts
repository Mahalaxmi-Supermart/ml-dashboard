import type { Order, OrderAddress } from '../orders/ordersTypes'

/** Single-line address for search in Google Maps. */
function addressQuery(a: OrderAddress): string {
  return [a.address_line1, a.address_line2, a.landmark, a.city, a.state, a.postal_code]
    .filter(Boolean)
    .join(', ')
}

export function mapsUrl(a: OrderAddress | null): string | null {
  if (!a) return null
  const q = addressQuery(a)
  return q ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}` : null
}

/** Street and area on one short line for list cards. */
export function shortAddress(a: OrderAddress | null): string {
  if (!a) return ''
  return [a.address_line1, a.address_line2, a.city].filter(Boolean).join(', ')
}

export function customerName(order: Order): string {
  return order.shipping_address?.poc_name || order.customer?.name || 'Customer'
}

/** Prefer the delivery address contact, then the customer's own number. */
export function customerPhone(order: Order): string | null {
  return order.shipping_address?.poc_phone_number || order.customer?.phone_number || null
}

export function itemCount(order: Order): number {
  return order.product_variants.reduce((sum, v) => sum + v.quantity, 0)
}
