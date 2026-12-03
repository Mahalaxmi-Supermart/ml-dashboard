import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import {
  DELIVERY_PAGE_SIZE,
  type DeliveriesState,
  type DeliveryTab,
  type FetchDeliveriesPayload,
  type FetchDeliveriesResult,
  type UpdateDeliveryPayload,
} from '../../pages/deliveries/deliveriesTypes'
import type { OrderDetail } from '../../pages/orders/ordersTypes'
import { asyncState } from '../../types/common'

const initialState: DeliveriesState = {
  tab: 'active',
  page: 1,
  hasMore: false,
  deliveriesList: asyncState([]),
  selectedDelivery: asyncState(null),
  updateDelivery: asyncState(null),
}

const deliveriesSlice = createSlice({
  name: 'deliveries',
  initialState,
  reducers: {
    setTab: (state, action: PayloadAction<DeliveryTab>) => {
      if (state.tab === action.payload) return
      state.tab = action.payload
      state.deliveriesList = asyncState([])
      state.page = 1
      state.hasMore = false
    },

    fetchListRequest: (state, _action: PayloadAction<FetchDeliveriesPayload>) => {
      state.deliveriesList.pending = true
      state.deliveriesList.error = null
    },
    fetchListSuccess: (state, action: PayloadAction<FetchDeliveriesResult>) => {
      const { page, rows } = action.payload
      // Page 1 replaces the list (first load or refresh); later pages append.
      const kept = page === 1 ? [] : state.deliveriesList.data
      const keptIds = new Set(kept.map((o) => o.id))
      state.deliveriesList.pending = false
      state.deliveriesList.data = [...kept, ...rows.filter((o) => !keptIds.has(o.id))]
      state.deliveriesList.error = null
      state.page = page
      state.hasMore = rows.length === DELIVERY_PAGE_SIZE
    },
    fetchListFailure: (state, action: PayloadAction<string>) => {
      state.deliveriesList.pending = false
      state.deliveriesList.error = action.payload
    },

    fetchDetailRequest: (state, _action: PayloadAction<number>) => {
      state.selectedDelivery.pending = true
      state.selectedDelivery.error = null
    },
    fetchDetailSuccess: (state, action: PayloadAction<OrderDetail>) => {
      state.selectedDelivery.pending = false
      state.selectedDelivery.data = action.payload
      state.selectedDelivery.error = null
    },
    fetchDetailFailure: (state, action: PayloadAction<string>) => {
      state.selectedDelivery.pending = false
      state.selectedDelivery.error = action.payload
    },
    clearSelectedDelivery: (state) => {
      state.selectedDelivery = asyncState(null)
      state.updateDelivery = asyncState(null)
    },

    updateDeliveryRequest: (state, _action: PayloadAction<UpdateDeliveryPayload>) => {
      state.updateDelivery.pending = true
      state.updateDelivery.error = null
    },
    updateDeliverySuccess: (state, action: PayloadAction<OrderDetail>) => {
      state.updateDelivery.pending = false
      state.updateDelivery.data = action.payload
      state.selectedDelivery.data = action.payload
      // Keep the list in step so going back doesn't show the old status.
      state.deliveriesList.data = state.deliveriesList.data.map((o) =>
        o.id === action.payload.id ? action.payload : o,
      )
    },
    updateDeliveryFailure: (state, action: PayloadAction<string>) => {
      state.updateDelivery.pending = false
      state.updateDelivery.error = action.payload
    },
    clearUpdateDelivery: (state) => {
      state.updateDelivery = asyncState(null)
    },
  },
})

export const {
  setTab,
  fetchListRequest,
  fetchListSuccess,
  fetchListFailure,
  fetchDetailRequest,
  fetchDetailSuccess,
  fetchDetailFailure,
  clearSelectedDelivery,
  updateDeliveryRequest,
  updateDeliverySuccess,
  updateDeliveryFailure,
  clearUpdateDelivery,
} = deliveriesSlice.actions

export default deliveriesSlice.reducer
