import type { PayloadAction } from '@reduxjs/toolkit'
import { call, put, takeEvery, takeLatest } from 'redux-saga/effects'
import type { EssentialProduct } from '../../pages/dailyEssentials/dailyEssentialsTypes'
import {
  fetchEssentialsFailure,
  fetchEssentialsRequest,
  fetchEssentialsSuccess,
  searchProductsFailure,
  searchProductsRequest,
  searchProductsSuccess,
  toggleEssentialFailure,
  toggleEssentialRequest,
  toggleEssentialSuccess,
  type ToggleEssentialRequest,
} from '../reducers/dailyEssentialsSlice'
import { apiErrorMessage } from '../../utils/apiErrorMessage'
import {
  fetchDailyEssentials,
  searchProductsToAdd,
  setDailyEssential,
} from '../services/dailyEssentialsService'

function* fetchListWorker() {
  try {
    const rows: EssentialProduct[] = yield call(fetchDailyEssentials)
    yield put(fetchEssentialsSuccess(rows))
  } catch (err: unknown) {
    yield put(fetchEssentialsFailure(apiErrorMessage(err)))
  }
}

function* searchWorker(action: PayloadAction<string>) {
  try {
    const rows: EssentialProduct[] = yield call(searchProductsToAdd, action.payload)
    yield put(searchProductsSuccess(rows))
  } catch (err: unknown) {
    yield put(searchProductsFailure(apiErrorMessage(err)))
  }
}

function* toggleWorker(action: PayloadAction<ToggleEssentialRequest>) {
  const { product, on } = action.payload
  try {
    yield call(setDailyEssential, product.id, on)
    yield put(toggleEssentialSuccess(action.payload))
  } catch (err: unknown) {
    yield put(toggleEssentialFailure({ productId: product.id, error: apiErrorMessage(err) }))
  }
}

export function* dailyEssentialsWatcher() {
  yield takeLatest(fetchEssentialsRequest.type, fetchListWorker)
  yield takeLatest(searchProductsRequest.type, searchWorker)
  // Several products can be added or removed at once.
  yield takeEvery(toggleEssentialRequest.type, toggleWorker)
}
