import type { PayloadAction } from '@reduxjs/toolkit'
import { call, put, takeLatest } from 'redux-saga/effects'
import type { Banner } from '../../pages/banners/bannersTypes'
import {
  deleteBannerFailure,
  deleteBannerRequest,
  deleteBannerSuccess,
  fetchBannerFailure,
  fetchBannerRequest,
  fetchBannerSuccess,
  fetchBannersFailure,
  fetchBannersRequest,
  fetchBannersSuccess,
  saveBannerFailure,
  saveBannerRequest,
  saveBannerSuccess,
  type SaveBannerRequest,
} from '../reducers/bannersSlice'
import { apiErrorMessage } from '../../utils/apiErrorMessage'
import {
  createBanner,
  deleteBanner,
  fetchBannerById,
  fetchBannersList,
  updateBanner,
} from '../services/bannersService'

function* fetchListWorker() {
  try {
    const rows: Banner[] = yield call(fetchBannersList)
    yield put(fetchBannersSuccess(rows))
  } catch (err: unknown) {
    yield put(fetchBannersFailure(apiErrorMessage(err)))
  }
}

function* fetchOneWorker(action: PayloadAction<number>) {
  try {
    const row: Banner = yield call(fetchBannerById, action.payload)
    yield put(fetchBannerSuccess(row))
  } catch (err: unknown) {
    yield put(fetchBannerFailure(apiErrorMessage(err)))
  }
}

function* saveWorker(action: PayloadAction<SaveBannerRequest>) {
  try {
    const { id, body } = action.payload
    const row: Banner =
      id === undefined ? yield call(createBanner, body) : yield call(updateBanner, id, body)
    yield put(saveBannerSuccess(row))
  } catch (err: unknown) {
    yield put(saveBannerFailure(apiErrorMessage(err)))
  }
}

function* deleteWorker(action: PayloadAction<number>) {
  try {
    yield call(deleteBanner, action.payload)
    yield put(deleteBannerSuccess(action.payload))
  } catch (err: unknown) {
    yield put(deleteBannerFailure(apiErrorMessage(err)))
  }
}

export function* bannersWatcher() {
  yield takeLatest(fetchBannersRequest.type, fetchListWorker)
  yield takeLatest(fetchBannerRequest.type, fetchOneWorker)
  yield takeLatest(saveBannerRequest.type, saveWorker)
  yield takeLatest(deleteBannerRequest.type, deleteWorker)
}
