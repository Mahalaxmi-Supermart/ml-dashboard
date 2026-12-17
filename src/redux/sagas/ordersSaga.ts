import { call, put, takeLatest } from 'redux-saga/effects'
import { CONFIRMED_ORDERS_POLL_QUERY, type OrdersListQuery } from '../../pages/orders/ordersTypes'
import {
  assignDeliveryPartnerFailure,
  assignDeliveryPartnerRequest,
  assignDeliveryPartnerSuccess,
  fetchCountFailure,
  fetchCountRequest,
  fetchCountSuccess,
  fetchDeliveryPartnersFailure,
  fetchDeliveryPartnersRequest,
  fetchDeliveryPartnersSuccess,
  fetchDetailFailure,
  fetchDetailRequest,
  fetchDetailSuccess,
  fetchListFailure,
  fetchListRequest,
  fetchListSuccess,
  pollConfirmedFailure,
  pollConfirmedRequest,
  pollConfirmedSuccess,
  updateOrderFailure,
  updateOrderRequest,
  updateOrderSuccess,
} from '../reducers/ordersSlice'
import {
  assignDeliveryPartner,
  fetchDeliveryPartners,
  fetchOrderDetail,
  fetchOrdersCount,
  fetchOrdersList,
  getApiErrorMessage,
  updateOrderStatus,
} from '../services/ordersService'

function* ordersListWorker(action: ReturnType<typeof fetchListRequest>) {
  const query: OrdersListQuery = action.payload
  try {
    const rows: Awaited<ReturnType<typeof fetchOrdersList>> = yield call(
      fetchOrdersList,
      query,
    )
    yield put(fetchListSuccess(rows))
  } catch (err: unknown) {
    yield put(fetchListFailure(getApiErrorMessage(err)))
  }
}

function* ordersCountWorker(action: ReturnType<typeof fetchCountRequest>) {
  try {
    const count: Awaited<ReturnType<typeof fetchOrdersCount>> = yield call(
      fetchOrdersCount,
      action.payload,
    )
    yield put(fetchCountSuccess(count))
  } catch (err: unknown) {
    yield put(fetchCountFailure(getApiErrorMessage(err)))
  }
}

function* orderDetailWorker(action: ReturnType<typeof fetchDetailRequest>) {
  try {
    const order: Awaited<ReturnType<typeof fetchOrderDetail>> = yield call(
      fetchOrderDetail,
      action.payload,
    )
    yield put(fetchDetailSuccess(order))
  } catch (err: unknown) {
    yield put(fetchDetailFailure(getApiErrorMessage(err)))
  }
}

function* updateOrderWorker(action: ReturnType<typeof updateOrderRequest>) {
  const { orderId, status, note } = action.payload
  try {
    yield call(updateOrderStatus, orderId, status, note)
    const order: Awaited<ReturnType<typeof fetchOrderDetail>> = yield call(
      fetchOrderDetail,
      orderId,
    )
    yield put(updateOrderSuccess(order))
  } catch (err: unknown) {
    yield put(updateOrderFailure(getApiErrorMessage(err)))
  }
}

function* assignDeliveryPartnerWorker(action: ReturnType<typeof assignDeliveryPartnerRequest>) {
  const { orderId, userId } = action.payload
  try {
    const order: Awaited<ReturnType<typeof assignDeliveryPartner>> = yield call(
      assignDeliveryPartner,
      orderId,
      userId,
    )
    yield put(assignDeliveryPartnerSuccess(order))
  } catch (err: unknown) {
    yield put(assignDeliveryPartnerFailure(getApiErrorMessage(err)))
  }
}

function* deliveryPartnersWorker() {
  try {
    const partners: Awaited<ReturnType<typeof fetchDeliveryPartners>> = yield call(
      fetchDeliveryPartners,
    )
    yield put(fetchDeliveryPartnersSuccess(partners))
  } catch (err: unknown) {
    yield put(fetchDeliveryPartnersFailure(getApiErrorMessage(err)))
  }
}

function* pollConfirmedWorker() {
  try {
    const rows: Awaited<ReturnType<typeof fetchOrdersList>> = yield call(
      fetchOrdersList,
      CONFIRMED_ORDERS_POLL_QUERY,
    )
    yield put(pollConfirmedSuccess(rows))
  } catch (err: unknown) {
    yield put(pollConfirmedFailure(getApiErrorMessage(err)))
  }
}

export function* ordersWatcher() {
  yield takeLatest(fetchListRequest.type, ordersListWorker)
  yield takeLatest(pollConfirmedRequest.type, pollConfirmedWorker)
  yield takeLatest(fetchCountRequest.type, ordersCountWorker)
  yield takeLatest(fetchDetailRequest.type, orderDetailWorker)
  yield takeLatest(updateOrderRequest.type, updateOrderWorker)
  yield takeLatest(assignDeliveryPartnerRequest.type, assignDeliveryPartnerWorker)
  yield takeLatest(fetchDeliveryPartnersRequest.type, deliveryPartnersWorker)
}
