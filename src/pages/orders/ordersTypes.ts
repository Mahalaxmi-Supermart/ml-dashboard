import type { AsyncState } from '../../types/common'
import type { SortOrder } from '../../types/listQuery'

export interface OrdersListQuery {
  page_no: number
  page_size: number
  sort_by: string
  sort_order: SortOrder
  /** Sent to API only when length ≥ 3 (same contract as products list). */
  search?: string | null
}

export const defaultOrdersListQuery: OrdersListQuery = {
  page_no: 1,
  page_size: 10,
  sort_by: 'created_at',
  sort_order: 'desc',
  search: null,
}

export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURNED'
  | 'REFUNDED'

export type ShipmentStatus = 'ASSIGNED' | 'IN_PROGRESS' | 'DELIVERED' | 'CANCELLED'

export interface OrderAddress {
  id: number
  poc_name: string | null
  poc_phone_number: string | null
  address_line1: string | null
  address_line2: string | null
  city: string | null
  state: string | null
  postal_code: string | null
  country: string | null
}

export interface OrderLineVariant {
  id: number
  name: string
  display_name: string | null
  sku: string | null
  quantity: number
  total_price: string | null
}

export interface OrderShipment {
  id: number
  order_id: number
  tracking_number: string | null
  status: ShipmentStatus | null
}

export interface Order {
  id: number
  account_id: number
  customer_id: number
  order_number: string
  subtotal_amount: string | null
  discount_amount: string | null
  total_amount: string | null
  status: OrderStatus
  reserved_till: string | null
  created_at: string
  updated_at: string
  billing_address: OrderAddress | null
  shipping_address: OrderAddress | null
  product_variants: OrderLineVariant[]
  shipment: OrderShipment | null
}

export interface OrdersState {
  lastQuery: OrdersListQuery
  ordersList: AsyncState<Order[]>
}
