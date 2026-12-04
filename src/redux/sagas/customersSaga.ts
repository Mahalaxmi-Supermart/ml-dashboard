import { call, put, select, takeLatest } from 'redux-saga/effects'
import * as actions from '../reducers/customersSlice'
import * as service from '../services/customersService'
import * as ordersService from '../services/ordersService'
import type { RootState } from '../../app/store'
import {
  CUSTOMER_ORDERS_PAGE_SIZE,
  type Customer,
  type CustomersState,
} from '../../pages/customers/customersTypes'
import type { Order, OrdersListQuery } from '../../pages/orders/ordersTypes'

function* fetchCustomersSaga() {
  try {
    const lastQuery: CustomersState['lastQuery'] = yield select((state: RootState) => state.customers.lastQuery)
    const response: Customer[] = yield call(service.fetchCustomersList, lastQuery)
    yield put(actions.fetchListSuccess(response))
    yield put(actions.fetchCountSuccess(0)) // Trigger count fetch if needed, or just call it directly
    
    // Fetch count in parallel or sequence
    const count: number = yield call(service.fetchCustomersCount, lastQuery)
    yield put(actions.fetchCountSuccess(count))
  } catch (error: any) {
    const msg = error?.message ?? 'Failed to fetch customers'
    yield put(actions.fetchListFailure(msg))
    yield put(actions.fetchCountFailure(msg))
  }
}

function* fetchCustomerDetailSaga(action: ReturnType<typeof actions.fetchDetailRequest>) {
  try {
    const response: Customer | null = yield call(service.fetchCustomerDetail, action.payload)
    if (response) {
      yield put(actions.fetchDetailSuccess(response))
    } else {
      yield put(actions.fetchDetailFailure('Customer not found'))
    }
  } catch (error: any) {
    yield put(actions.fetchDetailFailure(error?.message ?? 'Failed to fetch customer details'))
  }
}

function* fetchCustomerOrdersSaga(action: ReturnType<typeof actions.fetchOrdersRequest>) {
  const query: OrdersListQuery = {
    page_no: action.payload.page,
    page_size: CUSTOMER_ORDERS_PAGE_SIZE,
    sort_by: 'created_at',
    sort_order: 'desc',
    customer_id: action.payload.customerId,
  }
  try {
    const orders: Order[] = yield call(ordersService.fetchOrdersList, query)
    yield put(actions.fetchOrdersSuccess(orders))
  } catch (error) {
    yield put(actions.fetchOrdersFailure(ordersService.getApiErrorMessage(error)))
  }
  try {
    const count: number = yield call(ordersService.fetchOrdersCount, query)
    yield put(actions.fetchOrdersCountSuccess(count))
  } catch (error) {
    yield put(actions.fetchOrdersCountFailure(ordersService.getApiErrorMessage(error)))
  }
}

export function* customersWatcher() {
  yield takeLatest(actions.fetchPageRequest.type, fetchCustomersSaga)
  yield takeLatest(actions.fetchDetailRequest.type, fetchCustomerDetailSaga)
  yield takeLatest(actions.fetchOrdersRequest.type, fetchCustomerOrdersSaga)
}
