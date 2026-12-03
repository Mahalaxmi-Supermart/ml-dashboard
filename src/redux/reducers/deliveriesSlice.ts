import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type {
  DeliveriesState,
  DeliveryTab,
  UpdateDeliveryPayload,
} from '../../pages/deliveries/deliveriesTypes'
import type { Order, OrderDetail } from '../../pages/orders/ordersTypes'
import { asyncState } from '../../types/common'

const initialState: DeliveriesState = {
  tab: 'active',
  deliveriesList: asyncState([]),
  selectedDelivery: asyncState(null),
  updateDelivery: asyncState(null),
}

const deliveriesSlice = createSlice({
  name: 'deliveries',
  initialState,
  reducers: {
    fetchListRequest: (state, action: PayloadAction<DeliveryTab>) => {
      if (state.tab !== action.payload) state.deliveriesList.data = []
      state.tab = action.payload
      state.deliveriesList.pending = true
      state.deliveriesList.error = null
    },
    fetchListSuccess: (state, action: PayloadAction<Order[]>) => {
      state.deliveriesList.pending = false
      state.deliveriesList.data = action.payload
      state.deliveriesList.error = null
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
