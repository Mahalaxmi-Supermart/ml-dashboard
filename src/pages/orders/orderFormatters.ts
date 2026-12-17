import type { Order, OrderAddress, OrderStatus, ShipmentStatus } from './ordersTypes'

type ChipColor = 'default' | 'primary' | 'secondary' | 'error' | 'info' | 'success' | 'warning'

export function formatMoney(amount: string | null): string {
  if (amount == null || amount === '') return '—'
  const n = Number.parseFloat(amount)
  if (Number.isNaN(n)) return amount
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
  }).format(n)
}

export function formatDateTime(iso: string | null): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return iso
  return new Intl.DateTimeFormat('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(d)
}

export function orderStatusLabel(status: string): string {
  if (status === 'PENDING') return 'Awaiting payment'
  const s = status.replace(/_/g, ' ').toLowerCase()
  return s.charAt(0).toUpperCase() + s.slice(1)
}

export function orderStatusChipProps(status: OrderStatus): { label: string; color: ChipColor } {
  const label = orderStatusLabel(status)
  switch (status) {
    case 'PENDING':
      return { label, color: 'warning' }
    case 'CONFIRMED':
      return { label, color: 'info' }
    case 'PACKED':
      return { label, color: 'secondary' }
    case 'OUT_FOR_DELIVERY':
      return { label, color: 'primary' }
    case 'DELIVERED':
      return { label, color: 'success' }
    case 'CANCELLED':
    case 'RETURNED':
    case 'REFUNDED':
      return { label, color: 'error' }
    default:
      return { label, color: 'default' }
  }
}

export function shipmentStatusChipProps(
  status: ShipmentStatus | null,
): { label: string; color: ChipColor } | null {
  if (status == null) return null
  const label = status.replace(/_/g, ' ')
  switch (status) {
    case 'ASSIGNED':
      return { label, color: 'info' }
    case 'IN_PROGRESS':
      return { label, color: 'primary' }
    case 'DELIVERED':
      return { label, color: 'success' }
    case 'CANCELLED':
      return { label, color: 'error' }
    default:
      return { label, color: 'default' }
  }
}

export function paymentStatusColor(status: string): ChipColor {
  switch (status) {
    case 'PAID':
      return 'success'
    case 'PENDING':
      return 'warning'
    case 'FAILED':
    case 'CANCELLED':
      return 'error'
    case 'REFUNDED':
      return 'info'
    default:
      return 'default'
  }
}

/** "Rice 1kg × 2; Salt × 1" */
export function lineItemsSummary(order: Order): string {
  const lines = order.product_variants
  if (!lines.length) return '—'
  const parts = lines.map((v) => {
    const label = (v.display_name?.trim() || v.name || 'Item').trim()
    return `${label} × ${v.quantity}`
  })
  return parts.join('; ')
}

export function refundStatusLabel(status: string): string {
  switch (status) {
    case 'PROCESSED':
      return 'Refund processed'
    case 'FAILED':
      return 'Refund failed, retry from Razorpay'
    default:
      return 'Refund in progress'
  }
}

/** Name, street lines, landmark, city line and phone, skipping blanks. */
export function addressLines(a: OrderAddress | null): string[] {
  if (!a) return []
  return [
    a.poc_name,
    a.address_line1,
    a.address_line2,
    a.landmark ? `Near ${a.landmark}` : null,
    [a.city, a.state, a.postal_code].filter(Boolean).join(', '),
    a.poc_phone_number,
  ].filter((l): l is string => Boolean(l && l.trim()))
}
