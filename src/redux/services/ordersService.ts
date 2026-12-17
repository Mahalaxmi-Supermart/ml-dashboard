import axios from 'axios'
import type {
  DeliveryPartner,
  Order,
  OrderAddress,
  OrderCustomer,
  OrderDetail,
  OrderLineVariant,
  OrderPayment,
  OrderShipment,
  OrderStatus,
  OrderStatusHistoryEntry,
  OrdersListQuery,
} from '../../pages/orders/ordersTypes'
import { DELIVERY_AGENT_ROLE_ID } from '../../pages/orders/ordersTypes'
import dashboardAxiosInstance from '../../services/dashboardAxiosInstance'

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null
}

function str(x: unknown): string | null {
  if (typeof x === 'string') return x
  if (typeof x === 'number') return String(x)
  return null
}

function num(x: unknown): number | null {
  const n = typeof x === 'number' ? x : Number(x)
  return x == null || Number.isNaN(n) ? null : n
}

/** Backend errors look like { error: { message } }; fall back to axios' message. */
export function getApiErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: unknown; error?: unknown } | undefined
    if (isRecord(data?.error) && typeof data.error.message === 'string') return data.error.message
    if (typeof data?.message === 'string' && data.message) return data.message
    if (typeof data?.error === 'string' && data.error) return data.error
    return err.message ?? 'Request failed'
  }
  if (err instanceof Error) return err.message
  return 'Request failed'
}

function parseAddress(raw: unknown): OrderAddress | null {
  if (!isRecord(raw)) return null
  return {
    id: typeof raw.id === 'number' ? raw.id : Number(raw.id) || 0,
    poc_name: typeof raw.poc_name === 'string' ? raw.poc_name : null,
    poc_phone_number: typeof raw.poc_phone_number === 'string' ? raw.poc_phone_number : null,
    address_line1: typeof raw.address_line1 === 'string' ? raw.address_line1 : null,
    address_line2: typeof raw.address_line2 === 'string' ? raw.address_line2 : null,
    landmark: typeof raw.landmark === 'string' ? raw.landmark : null,
    city: typeof raw.city === 'string' ? raw.city : null,
    state: typeof raw.state === 'string' ? raw.state : null,
    postal_code: typeof raw.postal_code === 'string' ? raw.postal_code : null,
    country: typeof raw.country === 'string' ? raw.country : null,
  }
}

function parseLineVariant(raw: unknown): OrderLineVariant | null {
  if (!isRecord(raw)) return null
  const id = typeof raw.id === 'number' ? raw.id : Number(raw.id)
  if (Number.isNaN(id)) return null
  const qty = typeof raw.quantity === 'number' ? raw.quantity : Number(raw.quantity)
  return {
    id,
    product_name: str(raw.product_name),
    name: typeof raw.name === 'string' ? raw.name : '',
    display_name: typeof raw.display_name === 'string' ? raw.display_name : null,
    sku: typeof raw.sku === 'string' ? raw.sku : null,
    quantity: Number.isNaN(qty) ? 0 : qty,
    unit_price: str(raw.unit_price),
    total_price: str(raw.total_price),
  }
}

function parseShipment(raw: unknown): OrderShipment | null {
  if (raw == null) return null
  if (!isRecord(raw)) return null
  const id = typeof raw.id === 'number' ? raw.id : Number(raw.id)
  const orderId = typeof raw.order_id === 'number' ? raw.order_id : Number(raw.order_id)
  if (Number.isNaN(id) || Number.isNaN(orderId)) return null
  const status = raw.status
  return {
    id,
    order_id: orderId,
    tracking_number: typeof raw.tracking_number === 'string' ? raw.tracking_number : null,
    status:
      typeof status === 'string'
        ? (status as OrderShipment['status'])
        : null,
    user_id: num(raw.user_id),
    user_name: str(raw.user_name),
    user_phone: str(raw.user_phone),
  }
}

function parseOrder(raw: unknown): Order | null {
  if (!isRecord(raw)) return null
  const id = typeof raw.id === 'number' ? raw.id : Number(raw.id)
  if (Number.isNaN(id)) return null
  const accountId = typeof raw.account_id === 'number' ? raw.account_id : Number(raw.account_id)
  const customerId =
    typeof raw.customer_id === 'number' ? raw.customer_id : Number(raw.customer_id)
  const status = raw.status
  const variantsRaw = raw.product_variants
  const variants: OrderLineVariant[] = Array.isArray(variantsRaw)
    ? variantsRaw.map(parseLineVariant).filter((v): v is OrderLineVariant => v != null)
    : []

  return {
    id,
    account_id: Number.isNaN(accountId) ? 0 : accountId,
    customer_id: Number.isNaN(customerId) ? 0 : customerId,
    order_number: typeof raw.order_number === 'string' ? raw.order_number : String(id),
    subtotal_amount: str(raw.subtotal_amount),
    discount_amount: str(raw.discount_amount),
    delivery_fee: str(raw.delivery_fee),
    total_amount: str(raw.total_amount),
    status: typeof status === 'string' ? (status as Order['status']) : 'PENDING',
    reserved_till: typeof raw.reserved_till === 'string' ? raw.reserved_till : null,
    created_at: typeof raw.created_at === 'string' ? raw.created_at : '',
    updated_at: typeof raw.updated_at === 'string' ? raw.updated_at : '',
    billing_address: parseAddress(raw.billing_address),
    shipping_address: parseAddress(raw.shipping_address),
    product_variants: variants,
    shipment: parseShipment(raw.shipment),
    customer: parseCustomer(raw.customer),
  }
}

function parseHistoryEntry(raw: unknown): OrderStatusHistoryEntry | null {
  if (!isRecord(raw)) return null
  const id = num(raw.id)
  if (id == null || typeof raw.to_status !== 'string') return null
  return {
    id,
    from_status: typeof raw.from_status === 'string' ? (raw.from_status as OrderStatus) : null,
    to_status: raw.to_status as OrderStatus,
    actor_type: typeof raw.actor_type === 'string' ? raw.actor_type : 'SYSTEM',
    actor_id: num(raw.actor_id),
    note: str(raw.note),
    created_at: str(raw.created_at) ?? '',
  }
}

function parsePayment(raw: unknown): OrderPayment | null {
  if (!isRecord(raw)) return null
  const id = num(raw.id)
  if (id == null) return null
  return {
    id,
    razorpay_order_id: str(raw.razorpay_order_id) ?? '',
    razorpay_payment_id: str(raw.razorpay_payment_id),
    razorpay_refund_id: str(raw.razorpay_refund_id),
    amount: str(raw.amount),
    currency: str(raw.currency) ?? 'INR',
    status: str(raw.status) ?? '',
    failure_reason: str(raw.failure_reason),
    paid_at: str(raw.paid_at),
    refund_status: str(raw.refund_status),
    refund_amount: str(raw.refund_amount),
    refunded_at: str(raw.refunded_at),
    created_at: str(raw.created_at),
  }
}

function parseCustomer(raw: unknown): OrderCustomer | null {
  if (!isRecord(raw)) return null
  const id = num(raw.id)
  if (id == null) return null
  return {
    id,
    name: str(raw.name) ?? '',
    phone_number: str(raw.phone_number) ?? '',
    email_id: str(raw.email_id),
  }
}

function parseOrderDetail(raw: unknown): OrderDetail | null {
  const order = parseOrder(raw)
  if (!order || !isRecord(raw)) return null
  return {
    ...order,
    confirmed_at: str(raw.confirmed_at),
    cancelled_at: str(raw.cancelled_at),
    cancel_reason: str(raw.cancel_reason),
    delivered_at: str(raw.delivered_at),
    payments: Array.isArray(raw.payments)
      ? raw.payments.map(parsePayment).filter((p): p is OrderPayment => p != null)
      : [],
    status_history: Array.isArray(raw.status_history)
      ? raw.status_history
          .map(parseHistoryEntry)
          .filter((h): h is OrderStatusHistoryEntry => h != null)
      : [],
  }
}

export function orderDetailFromResponse(body: unknown): OrderDetail {
  const order =
    isRecord(body) && isRecord(body.data) ? parseOrderDetail(body.data.order) : null
  if (!order) throw new Error('Order not found')
  return order
}

export function normalizeOrdersResponse(body: unknown): Order[] {
  if (!isRecord(body)) return []
  const data = body.data
  if (!isRecord(data)) return []
  const orders = data.orders
  if (!Array.isArray(orders)) return []
  return orders.map(parseOrder).filter((o): o is Order => o != null)
}

export function buildOrdersQueryParams(query: OrdersListQuery): Record<string, string | number> {
  const o: Record<string, string | number> = {
    page_no: query.page_no,
    page_size: query.page_size,
    sort_by: query.sort_by,
    sort_order: query.sort_order,
  }
  const search = query.search?.trim()
  if (search && search.length >= 3) o.search = search
  if (query.status) o.status = query.status
  if (query.customer_id) o.customer_id = query.customer_id
  return o
}

export async function fetchOrdersList(query: OrdersListQuery): Promise<Order[]> {
  const { data } = await dashboardAxiosInstance.get<unknown>('/orders/', {
    params: buildOrdersQueryParams(query),
    paramsSerializer: { indexes: null },
  })
  return normalizeOrdersResponse(data)
}

export async function fetchOrdersCount(query: OrdersListQuery): Promise<number> {
  const { data } = await dashboardAxiosInstance.get<unknown>('/orders/count', {
    params: buildOrdersQueryParams(query),
  })
  if (isRecord(data) && isRecord(data.data) && typeof data.data.count === 'number') {
    return data.data.count
  }
  return 0
}

export async function fetchOrderDetail(orderId: number): Promise<OrderDetail> {
  const { data } = await dashboardAxiosInstance.get<unknown>(`/orders/${orderId}/`)
  return orderDetailFromResponse(data)
}

export async function updateOrderStatus(
  orderId: number,
  status: OrderStatus,
  note?: string,
): Promise<void> {
  await dashboardAxiosInstance.put(`/orders/${orderId}/`, {
    status,
    ...(note ? { note } : {}),
  })
}

export async function assignDeliveryPartner(orderId: number, userId: number): Promise<OrderDetail> {
  const { data } = await dashboardAxiosInstance.put<unknown>(`/orders/${orderId}/shipment/`, {
    user_id: userId,
  })
  return orderDetailFromResponse(data)
}

export async function fetchDeliveryPartners(): Promise<DeliveryPartner[]> {
  const { data } = await dashboardAxiosInstance.get<unknown>('/members/', {
    params: { role_ids: String(DELIVERY_AGENT_ROLE_ID), status: 1, page_size: 100 },
  })
  const members = isRecord(data) && isRecord(data.data) && Array.isArray(data.data.members)
    ? data.data.members
    : []
  return members
    .filter(isRecord)
    .map((m): DeliveryPartner | null => {
      const id = num(m.id)
      if (id == null) return null
      const name = [str(m.first_name), str(m.last_name)].filter(Boolean).join(' ').trim()
      const contacts = Array.isArray(m.contacts) ? m.contacts.filter(isRecord) : []
      const contact = contacts.find((c) => c.is_default === true) ?? contacts[0]
      return {
        id,
        name: name || str(m.email_id) || `User #${id}`,
        phone: contact ? str(contact.phone_number) : null,
      }
    })
    .filter((p): p is DeliveryPartner => p != null)
}
