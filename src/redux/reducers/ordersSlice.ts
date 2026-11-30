import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import {
  defaultOrdersListQuery,
  type Order,
  type OrdersListQuery,
  type OrdersState,
} from '../../pages/orders/ordersTypes'
import { asyncState } from '../../types/common'

const initialState: OrdersState = {
  lastQuery: defaultOrdersListQuery,
  ordersList: asyncState([]),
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
    },
  },
})

export const { fetchListRequest, fetchListSuccess, fetchListFailure, clearOrdersList } =
  ordersSlice.actions

export default ordersSlice.reducer
