import type { AsyncState } from '../../types/common'
import type { Order, OrderDetail, OrderStatus, OrdersListQuery } from '../orders/ordersTypes'

export type DeliveryTab = 'active' | 'completed'

/** Orders per page; the list loads the next page when scrolled to the end. */
export const DELIVERY_PAGE_SIZE = 10

/** Active: oldest first so the next drop is on top. Completed: most recent first. */
export const DELIVERY_TAB_QUERY: Record<DeliveryTab, OrdersListQuery> = {
  active: {
    page_no: 1,
    page_size: DELIVERY_PAGE_SIZE,
    sort_by: 'created_at',
    sort_order: 'asc',
    status: 'CONFIRMED,PACKED,OUT_FOR_DELIVERY',
  },
  completed: {
    page_no: 1,
    page_size: DELIVERY_PAGE_SIZE,
    sort_by: 'delivered_at',
    sort_order: 'desc',
    status: 'DELIVERED',
  },
}

export interface DeliveryAction {
  to: OrderStatus
  label: string
  confirmTitle: string
  confirmText: string
}

/** Mirrors DELIVERY_PARTNER_ORDER_STATUS_TRANSITIONS in ml-dashboard-backend src/consts/order.py. */
export const DELIVERY_ACTIONS: Partial<Record<OrderStatus, DeliveryAction>> = {
  PACKED: {
    to: 'OUT_FOR_DELIVERY',
    label: 'Start delivery',
    confirmTitle: 'Start this delivery?',
    confirmText: 'Confirm you have picked up the order and are leaving for the customer.',
  },
  OUT_FOR_DELIVERY: {
    to: 'DELIVERED',
    label: 'Mark delivered',
    confirmTitle: 'Mark as delivered?',
    confirmText: 'Confirm the customer has received all items.',
  },
}

/** Short line telling the partner what happens next. */
export const DELIVERY_STATUS_HINT: Partial<Record<OrderStatus, string>> = {
  CONFIRMED: 'The store is packing this order. You can start once it is packed.',
  PACKED: 'Packed and ready for pickup.',
  OUT_FOR_DELIVERY: 'On the way to the customer.',
}

export interface FetchDeliveriesPayload {
  tab: DeliveryTab
  page: number
}

export interface FetchDeliveriesResult {
  page: number
  rows: Order[]
}

export interface UpdateDeliveryPayload {
  orderId: number
  status: OrderStatus
}

export interface DeliveriesState {
  tab: DeliveryTab
  /** Last page loaded into deliveriesList. */
  page: number
  hasMore: boolean
  deliveriesList: AsyncState<Order[]>
  selectedDelivery: AsyncState<OrderDetail | null>
  updateDelivery: AsyncState<OrderDetail | null>
}
