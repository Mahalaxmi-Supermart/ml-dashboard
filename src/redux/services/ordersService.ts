import type {
  Order,
  OrderAddress,
  OrderLineVariant,
  OrderShipment,
  OrdersListQuery,
} from '../../pages/orders/ordersTypes'
import dashboardAxiosInstance from '../../services/dashboardAxiosInstance'

function isRecord(x: unknown): x is Record<string, unknown> {
  return typeof x === 'object' && x !== null
}

function parseAddress(raw: unknown): OrderAddress | null {
  if (!isRecord(raw)) return null
  return {
    id: typeof raw.id === 'number' ? raw.id : Number(raw.id) || 0,
    poc_name: typeof raw.poc_name === 'string' ? raw.poc_name : null,
    poc_phone_number: typeof raw.poc_phone_number === 'string' ? raw.poc_phone_number : null,
    address_line1: typeof raw.address_line1 === 'string' ? raw.address_line1 : null,
    address_line2: typeof raw.address_line2 === 'string' ? raw.address_line2 : null,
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
    name: typeof raw.name === 'string' ? raw.name : '',
    display_name: typeof raw.display_name === 'string' ? raw.display_name : null,
    sku: typeof raw.sku === 'string' ? raw.sku : null,
    quantity: Number.isNaN(qty) ? 0 : qty,
    total_price: typeof raw.total_price === 'string' ? raw.total_price : null,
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
    subtotal_amount: typeof raw.subtotal_amount === 'string' ? raw.subtotal_amount : null,
    discount_amount:
      raw.discount_amount == null
        ? null
        : typeof raw.discount_amount === 'string'
          ? raw.discount_amount
          : String(raw.discount_amount),
    total_amount: typeof raw.total_amount === 'string' ? raw.total_amount : null,
    status: typeof status === 'string' ? (status as Order['status']) : 'PENDING',
    reserved_till: typeof raw.reserved_till === 'string' ? raw.reserved_till : null,
    created_at: typeof raw.created_at === 'string' ? raw.created_at : '',
    updated_at: typeof raw.updated_at === 'string' ? raw.updated_at : '',
    billing_address: parseAddress(raw.billing_address),
    shipping_address: parseAddress(raw.shipping_address),
    product_variants: variants,
    shipment: parseShipment(raw.shipment),
  }
}

function normalizeOrdersResponse(body: unknown): Order[] {
  if (!isRecord(body)) return []
  const data = body.data
  if (!isRecord(data)) return []
  const orders = data.orders
  if (!Array.isArray(orders)) return []
  return orders.map(parseOrder).filter((o): o is Order => o != null)
}

function buildOrdersQueryParams(query: OrdersListQuery): Record<string, string | number> {
  const o: Record<string, string | number> = {
    page_no: query.page_no,
    page_size: query.page_size,
    sort_by: query.sort_by,
    sort_order: query.sort_order,
  }
  const search = query.search?.trim()
  if (search && search.length >= 3) o.search = search
  return o
}

export async function fetchOrdersList(query: OrdersListQuery): Promise<Order[]> {
  const { data } = await dashboardAxiosInstance.get<unknown>('/orders/', {
    params: buildOrdersQueryParams(query),
    paramsSerializer: { indexes: null },
  })
  return normalizeOrdersResponse(data)
}
