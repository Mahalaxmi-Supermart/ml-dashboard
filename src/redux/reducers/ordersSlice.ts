import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import {
  defaultOrdersListQuery,
  type AssignDeliveryPartnerPayload,
  type DeliveryPartner,
  type Order,
  type OrderDetail,
  type OrdersListQuery,
  type OrdersState,
  type UpdateOrderStatusPayload,
} from '../../pages/orders/ordersTypes'
import { asyncState } from '../../types/common'

const initialState: OrdersState = {
  lastQuery: defaultOrdersListQuery,
  ordersList: asyncState([]),
  ordersCount: asyncState(0),
  selectedOrder: asyncState(null),
  updateOrder: asyncState(null),
  assignDeliveryPartner: asyncState(null),
  deliveryPartnersList: asyncState([]),
  confirmedOrders: asyncState([]),
  confirmedPolled: false,
  newOrderIds: [],
  lastNewOrder: null,
  newOrdersTick: 0,
}

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    fetchListRequest: (state, action: PayloadAction<OrdersListQuery>) => {
      state.lastQuery = action.payload
      state.ordersList.pending = true
      state.ordersList.error = null
    },
    fetchListSuccess: (state, action: PayloadAction<Order[]>) => {
      state.ordersList.pending = false
      state.ordersList.data = action.payload
      state.ordersList.error = null
    },
    fetchListFailure: (state, action: PayloadAction<string>) => {
      state.ordersList.pending = false
      state.ordersList.error = action.payload
    },
    clearOrdersList: (state) => {
      state.lastQuery = defaultOrdersListQuery
      state.ordersList = asyncState([])
      state.ordersCount = asyncState(0)
    },

    fetchCountRequest: (state, _action: PayloadAction<OrdersListQuery>) => {
      state.ordersCount.pending = true
      state.ordersCount.error = null
    },
    fetchCountSuccess: (state, action: PayloadAction<number>) => {
      state.ordersCount.pending = false
      state.ordersCount.data = action.payload
    },
    fetchCountFailure: (state, action: PayloadAction<string>) => {
      state.ordersCount.pending = false
      state.ordersCount.error = action.payload
    },

    fetchDetailRequest: (state, _action: PayloadAction<number>) => {
      state.selectedOrder.pending = true
      state.selectedOrder.error = null
    },
    fetchDetailSuccess: (state, action: PayloadAction<OrderDetail>) => {
      state.selectedOrder.pending = false
      state.selectedOrder.data = action.payload
      state.selectedOrder.error = null
    },
    fetchDetailFailure: (state, action: PayloadAction<string>) => {
      state.selectedOrder.pending = false
      state.selectedOrder.error = action.payload
    },
    clearSelectedOrder: (state) => {
      state.selectedOrder = asyncState(null)
      state.updateOrder = asyncState(null)
      state.assignDeliveryPartner = asyncState(null)
    },

    updateOrderRequest: (state, _action: PayloadAction<UpdateOrderStatusPayload>) => {
      state.updateOrder.pending = true
      state.updateOrder.error = null
    },
    updateOrderSuccess: (state, action: PayloadAction<OrderDetail>) => {
      state.updateOrder.pending = false
      state.updateOrder.data = action.payload
      state.selectedOrder.data = action.payload
    },
    updateOrderFailure: (state, action: PayloadAction<string>) => {
      state.updateOrder.pending = false
      state.updateOrder.error = action.payload
    },
    clearUpdateOrder: (state) => {
      state.updateOrder = asyncState(null)
    },

    assignDeliveryPartnerRequest: (state, _action: PayloadAction<AssignDeliveryPartnerPayload>) => {
      state.assignDeliveryPartner.pending = true
      state.assignDeliveryPartner.error = null
    },
    assignDeliveryPartnerSuccess: (state, action: PayloadAction<OrderDetail>) => {
      state.assignDeliveryPartner.pending = false
      state.assignDeliveryPartner.data = action.payload
      state.selectedOrder.data = action.payload
    },
    assignDeliveryPartnerFailure: (state, action: PayloadAction<string>) => {
      state.assignDeliveryPartner.pending = false
      state.assignDeliveryPartner.error = action.payload
    },
    clearAssignDeliveryPartner: (state) => {
      state.assignDeliveryPartner = asyncState(null)
    },

    fetchDeliveryPartnersRequest: (state) => {
      state.deliveryPartnersList.pending = true
      state.deliveryPartnersList.error = null
    },
    fetchDeliveryPartnersSuccess: (state, action: PayloadAction<DeliveryPartner[]>) => {
      state.deliveryPartnersList.pending = false
      state.deliveryPartnersList.data = action.payload
    },
    fetchDeliveryPartnersFailure: (state, action: PayloadAction<string>) => {
      state.deliveryPartnersList.pending = false
      state.deliveryPartnersList.error = action.payload
    },

    pollConfirmedRequest: (state) => {
      state.confirmedOrders.pending = true
    },
    pollConfirmedSuccess: (state, action: PayloadAction<Order[]>) => {
      const known = new Set(state.confirmedOrders.data.map((o) => o.id))
      const arrived = state.confirmedPolled
        ? action.payload.filter((o) => !known.has(o.id))
        : []
      state.confirmedOrders = { pending: false, data: action.payload, error: null }
      state.confirmedPolled = true
      if (arrived.length > 0) {
        const unseen = new Set(state.newOrderIds)
        arrived.forEach((o) => unseen.add(o.id))
        state.newOrderIds = [...unseen]
        state.lastNewOrder = arrived[0]
        state.newOrdersTick += 1
      }
    },
    pollConfirmedFailure: (state, action: PayloadAction<string>) => {
      state.confirmedOrders.pending = false
      state.confirmedOrders.error = action.payload
    },
    /** The orders page is showing, so its arrivals no longer count as unseen. */
    markNewOrdersSeen: (state) => {
      state.newOrderIds = []
    },
    /** On leaving the staff layout, so the next login doesn't treat every order as new. */
    resetNewOrdersPoll: (state) => {
      state.confirmedOrders = asyncState([])
      state.confirmedPolled = false
      state.newOrderIds = []
      state.lastNewOrder = null
    },
  },
})

export const {
  fetchListRequest,
  fetchListSuccess,
  fetchListFailure,
  clearOrdersList,
  fetchCountRequest,
  fetchCountSuccess,
  fetchCountFailure,
  fetchDetailRequest,
  fetchDetailSuccess,
  fetchDetailFailure,
  clearSelectedOrder,
  updateOrderRequest,
  updateOrderSuccess,
  updateOrderFailure,
  clearUpdateOrder,
  assignDeliveryPartnerRequest,
  assignDeliveryPartnerSuccess,
  assignDeliveryPartnerFailure,
  clearAssignDeliveryPartner,
  fetchDeliveryPartnersRequest,
  fetchDeliveryPartnersSuccess,
  fetchDeliveryPartnersFailure,
  pollConfirmedRequest,
  pollConfirmedSuccess,
  pollConfirmedFailure,
  markNewOrdersSeen,
  resetNewOrdersPoll,
} = ordersSlice.actions

export default ordersSlice.reducer
