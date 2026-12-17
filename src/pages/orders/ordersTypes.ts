import type { AsyncState } from '../../types/common'
import type { SortOrder } from '../../types/listQuery'

export interface OrdersListQuery {
  page_no: number
  page_size: number
  sort_by: string
  sort_order: SortOrder
  /** Sent to API only when length ≥ 3 (same contract as products list). */
  search?: string | null
  /** Single status or comma-separated statuses; null = all. */
  status?: string | null
  /** Only this customer's orders. */
  customer_id?: number | null
}

export const defaultOrdersListQuery: OrdersListQuery = {
  page_no: 1,
  page_size: 10,
  sort_by: 'created_at',
  sort_order: 'desc',
  search: null,
  status: null,
}

/** Orders paid for and waiting to be packed; polled to spot new ones. */
export const CONFIRMED_ORDERS_POLL_QUERY: OrdersListQuery = {
  page_no: 1,
  page_size: 50,
  sort_by: 'created_at',
  sort_order: 'desc',
  search: null,
  status: 'CONFIRMED',
}

/** How often the staff dashboard checks for new orders. */
export const NEW_ORDERS_POLL_MS = 20_000

/** Must match ml-dashboard-backend src/consts/order.py */
export type OrderStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'PACKED'
  | 'OUT_FOR_DELIVERY'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURNED'
  | 'REFUNDED'

export interface OrderStatusAction {
  to: OrderStatus
  label: string
  /** Destructive actions ask for confirmation and an optional reason. */
  destructive?: boolean
  /** Shown in the confirmation dialog of a destructive action. */
  confirmText?: string
}

const CANCEL_PAID_ORDER: OrderStatusAction = {
  to: 'CANCELLED',
  label: 'Cancel & refund',
  destructive: true,
  confirmText:
    'The items go back into stock and the full payment is refunded to the customer through Razorpay.',
}

/** Status changes a dashboard user can make (mirrors USER_ORDER_STATUS_TRANSITIONS). */
export const ORDER_STATUS_ACTIONS: Partial<Record<OrderStatus, OrderStatusAction[]>> = {
  PENDING: [
    {
      to: 'CANCELLED',
      label: 'Cancel order',
      destructive: true,
      confirmText: 'The order is unpaid. Cancelling releases its reserved stock and any coupon it used.',
    },
  ],
  CONFIRMED: [{ to: 'PACKED', label: 'Mark packed' }, CANCEL_PAID_ORDER],
  PACKED: [{ to: 'OUT_FOR_DELIVERY', label: 'Out for delivery' }, CANCEL_PAID_ORDER],
  OUT_FOR_DELIVERY: [{ to: 'DELIVERED', label: 'Mark delivered' }],
}

/** Orders in these statuses can have a delivery partner assigned or changed. */
export const DELIVERY_ASSIGNABLE_STATUSES: OrderStatus[] = ['CONFIRMED', 'PACKED', 'OUT_FOR_DELIVERY']

export const ORDER_STATUS_FILTERS: { value: string; label: string }[] = [
  { value: '', label: 'All orders' },
  { value: 'CONFIRMED,PACKED,OUT_FOR_DELIVERY', label: 'To fulfil' },
  { value: 'PENDING', label: 'Awaiting payment' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PACKED', label: 'Packed' },
  { value: 'OUT_FOR_DELIVERY', label: 'Out for delivery' },
  { value: 'DELIVERED', label: 'Delivered' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

/** roles.id of DeliveryAgent (also used when inviting delivery partners). */
export const DELIVERY_AGENT_ROLE_ID = 2

export type ShipmentStatus = 'ASSIGNED' | 'IN_PROGRESS' | 'DELIVERED' | 'CANCELLED'

export interface OrderAddress {
  id: number
  poc_name: string | null
  poc_phone_number: string | null
  address_line1: string | null
  address_line2: string | null
  landmark: string | null
  city: string | null
  state: string | null
  postal_code: string | null
  country: string | null
}

export interface OrderLineVariant {
  id: number
  /** Product name at order time (null for orders placed before snapshots). */
  product_name: string | null
  name: string
  display_name: string | null
  sku: string | null
  quantity: number
  unit_price: string | null
  total_price: string | null
}

export interface OrderShipment {
  id: number
  order_id: number
  tracking_number: string | null
  status: ShipmentStatus | null
  user_id: number | null
  user_name: string | null
  user_phone: string | null
}

export interface Order {
  id: number
  account_id: number
  customer_id: number
  order_number: string
  subtotal_amount: string | null
  discount_amount: string | null
  delivery_fee: string | null
  total_amount: string | null
  status: OrderStatus
  reserved_till: string | null
  created_at: string
  updated_at: string
  billing_address: OrderAddress | null
  shipping_address: OrderAddress | null
  product_variants: OrderLineVariant[]
  shipment: OrderShipment | null
  /** Only filled in list responses that ask for it (deliveries); always on detail. */
  customer: OrderCustomer | null
}

export interface OrderStatusHistoryEntry {
  id: number
  from_status: OrderStatus | null
  to_status: OrderStatus
  actor_type: 'SYSTEM' | 'CUSTOMER' | 'USER' | string
  actor_id: number | null
  note: string | null
  created_at: string
}

export interface OrderPayment {
  id: number
  razorpay_order_id: string
  razorpay_payment_id: string | null
  razorpay_refund_id: string | null
  amount: string | null
  currency: string
  status: string
  failure_reason: string | null
  paid_at: string | null
  /** PENDING, PROCESSED or FAILED once a refund was issued. */
  refund_status: string | null
  refund_amount: string | null
  refunded_at: string | null
  created_at: string | null
}

export interface OrderCustomer {
  id: number
  name: string
  phone_number: string
  email_id: string | null
}

export interface OrderDetail extends Order {
  confirmed_at: string | null
  cancelled_at: string | null
  cancel_reason: string | null
  delivered_at: string | null
  payments: OrderPayment[]
  status_history: OrderStatusHistoryEntry[]
}

export interface DeliveryPartner {
  id: number
  name: string
  phone: string | null
}

export interface OrdersState {
  lastQuery: OrdersListQuery
  ordersList: AsyncState<Order[]>
  ordersCount: AsyncState<number>
  selectedOrder: AsyncState<OrderDetail | null>
  updateOrder: AsyncState<OrderDetail | null>
  assignDeliveryPartner: AsyncState<OrderDetail | null>
  deliveryPartnersList: AsyncState<DeliveryPartner[]>
  /** Orders awaiting packing, refreshed by the new-orders poll. */
  confirmedOrders: AsyncState<Order[]>
  /** False until the first poll result, which seeds the known set without alerting. */
  confirmedPolled: boolean
  /** Confirmed orders that arrived since the orders page was last viewed. */
  newOrderIds: number[]
  /** The most recent arrival, for the alert. */
  lastNewOrder: Order | null
  /** Increments on each arrival so listeners react once per batch of new orders. */
  newOrdersTick: number
}

export interface UpdateOrderStatusPayload {
  orderId: number
  status: OrderStatus
  note?: string
}

export interface AssignDeliveryPartnerPayload {
  orderId: number
  userId: number
}
