import axios from 'axios'
import { call, put, takeLatest } from 'redux-saga/effects'
import type { OrdersListQuery } from '../../pages/orders/ordersTypes'
import {
  fetchListFailure,
  fetchListRequest,
  fetchListSuccess,
} from '../reducers/ordersSlice'
import { fetchOrdersList } from '../services/ordersService'

function getErrorMessage(err: unknown): string {
  if (axios.isAxiosError(err)) {
    const data = err.response?.data as { message?: string; error?: string } | undefined
    if (typeof data?.message === 'string' && data.message) return data.message
    if (typeof data?.error === 'string' && data.error) return data.error
    return err.message ?? 'Request failed'
  }
  if (err instanceof Error) return err.message
  return 'Request failed'
}

function* ordersListWorker(action: ReturnType<typeof fetchListRequest>) {
  const query: OrdersListQuery = action.payload
  try {
    const rows: Awaited<ReturnType<typeof fetchOrdersList>> = yield call(
      fetchOrdersList,
      query,
    )
    yield put(fetchListSuccess(rows))
  } catch (err: unknown) {
    yield put(fetchListFailure(getErrorMessage(err)))
  }
}

export function* ordersWatcher() {
  yield takeLatest(fetchListRequest.type, ordersListWorker)
}
