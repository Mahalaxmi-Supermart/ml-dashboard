import { call, put, takeLatest } from 'redux-saga/effects'
import {
  fetchDetailFailure,
  fetchDetailRequest,
  fetchDetailSuccess,
  fetchListFailure,
  fetchListRequest,
  fetchListSuccess,
  updateDeliveryFailure,
  updateDeliveryRequest,
  updateDeliverySuccess,
} from '../reducers/deliveriesSlice'
import {
  fetchDeliveriesList,
  fetchDeliveryDetail,
  updateDeliveryStatus,
} from '../services/deliveriesService'
import { getApiErrorMessage } from '../services/ordersService'

function* deliveriesListWorker(action: ReturnType<typeof fetchListRequest>) {
  const { tab, page } = action.payload
  try {
    const rows: Awaited<ReturnType<typeof fetchDeliveriesList>> = yield call(
      fetchDeliveriesList,
      tab,
      page,
    )
    yield put(fetchListSuccess({ page, rows }))
  } catch (err: unknown) {
    yield put(fetchListFailure(getApiErrorMessage(err)))
  }
}

function* deliveryDetailWorker(action: ReturnType<typeof fetchDetailRequest>) {
  try {
    const order: Awaited<ReturnType<typeof fetchDeliveryDetail>> = yield call(
      fetchDeliveryDetail,
      action.payload,
    )
    yield put(fetchDetailSuccess(order))
  } catch (err: unknown) {
    yield put(fetchDetailFailure(getApiErrorMessage(err)))
  }
}

function* updateDeliveryWorker(action: ReturnType<typeof updateDeliveryRequest>) {
  const { orderId, status } = action.payload
  try {
    const order: Awaited<ReturnType<typeof updateDeliveryStatus>> = yield call(
      updateDeliveryStatus,
      orderId,
      status,
    )
    yield put(updateDeliverySuccess(order))
  } catch (err: unknown) {
    yield put(updateDeliveryFailure(getApiErrorMessage(err)))
  }
}

export function* deliveriesWatcher() {
  yield takeLatest(fetchListRequest.type, deliveriesListWorker)
  yield takeLatest(fetchDetailRequest.type, deliveryDetailWorker)
  yield takeLatest(updateDeliveryRequest.type, updateDeliveryWorker)
}
