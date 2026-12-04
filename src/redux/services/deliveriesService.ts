import type { DeliveryTab } from '../../pages/deliveries/deliveriesTypes'
import { DELIVERY_TAB_QUERY } from '../../pages/deliveries/deliveriesTypes'
import type { Order, OrderDetail, OrderStatus } from '../../pages/orders/ordersTypes'
import dashboardAxiosInstance from '../../services/dashboardAxiosInstance'
import {
  buildOrdersQueryParams,
  normalizeOrdersResponse,
  orderDetailFromResponse,
} from './ordersService'

/** Orders assigned to the signed-in delivery partner. */
export async function fetchDeliveriesList(tab: DeliveryTab, page: number): Promise<Order[]> {
  const { data } = await dashboardAxiosInstance.get<unknown>('/deliveries/', {
    params: buildOrdersQueryParams({ ...DELIVERY_TAB_QUERY[tab], page_no: page }),
  })
  return normalizeOrdersResponse(data)
}

export async function fetchDeliveryDetail(orderId: number): Promise<OrderDetail> {
  const { data } = await dashboardAxiosInstance.get<unknown>(`/deliveries/${orderId}/`)
  return orderDetailFromResponse(data)
}

export async function updateDeliveryStatus(
  orderId: number,
  status: OrderStatus,
): Promise<OrderDetail> {
  const { data } = await dashboardAxiosInstance.put<unknown>(`/deliveries/${orderId}/`, { status })
  return orderDetailFromResponse(data)
}
