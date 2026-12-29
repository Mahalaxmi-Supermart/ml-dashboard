import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { Banner, BannersState, BannerUpsertPayload } from '../../pages/banners/bannersTypes'
import { asyncState } from '../../types/common'

const initialState: BannersState = {
  bannersList: asyncState([]),
  selectedBanner: asyncState(null),
  saveBanner: asyncState(null),
  deleteBanner: asyncState(null),
}

export type SaveBannerRequest =
  | { id?: undefined; body: BannerUpsertPayload }
  | { id: number; body: Partial<BannerUpsertPayload> }

function replaceInList(list: Banner[], banner: Banner): Banner[] {
  const i = list.findIndex((b) => b.id === banner.id)
  if (i === -1) return [...list, banner]
  const next = [...list]
  next[i] = banner
  return next
}

const bannersSlice = createSlice({
  name: 'banners',
  initialState,
  reducers: {
    fetchBannersRequest: (state) => {
      state.bannersList.pending = true
      state.bannersList.error = null
    },
    fetchBannersSuccess: (state, action: PayloadAction<Banner[]>) => {
      state.bannersList.pending = false
      state.bannersList.data = action.payload
    },
    fetchBannersFailure: (state, action: PayloadAction<string>) => {
      state.bannersList.pending = false
      state.bannersList.error = action.payload
    },

    fetchBannerRequest: (state, _action: PayloadAction<number>) => {
      state.selectedBanner = { pending: true, data: null, error: null }
    },
    fetchBannerSuccess: (state, action: PayloadAction<Banner>) => {
      state.selectedBanner = { pending: false, data: action.payload, error: null }
    },
    fetchBannerFailure: (state, action: PayloadAction<string>) => {
      state.selectedBanner = { pending: false, data: null, error: action.payload }
    },
    clearSelectedBanner: (state) => {
      state.selectedBanner = asyncState(null)
    },

    saveBannerRequest: (state, _action: PayloadAction<SaveBannerRequest>) => {
      state.saveBanner = { pending: true, data: null, error: null }
    },
    saveBannerSuccess: (state, action: PayloadAction<Banner>) => {
      state.saveBanner = { pending: false, data: action.payload, error: null }
      state.bannersList.data = replaceInList(state.bannersList.data, action.payload)
    },
    saveBannerFailure: (state, action: PayloadAction<string>) => {
      state.saveBanner = { pending: false, data: null, error: action.payload }
    },
    clearSaveBanner: (state) => {
      state.saveBanner = asyncState(null)
    },

    deleteBannerRequest: (state, _action: PayloadAction<number>) => {
      state.deleteBanner = { pending: true, data: null, error: null }
    },
    deleteBannerSuccess: (state, action: PayloadAction<number>) => {
      state.deleteBanner = { pending: false, data: action.payload, error: null }
      state.bannersList.data = state.bannersList.data.filter((b) => b.id !== action.payload)
    },
    deleteBannerFailure: (state, action: PayloadAction<string>) => {
      state.deleteBanner = { pending: false, data: null, error: action.payload }
    },
  },
})

export const {
  fetchBannersRequest,
  fetchBannersSuccess,
  fetchBannersFailure,
  fetchBannerRequest,
  fetchBannerSuccess,
  fetchBannerFailure,
  clearSelectedBanner,
  saveBannerRequest,
  saveBannerSuccess,
  saveBannerFailure,
  clearSaveBanner,
  deleteBannerRequest,
  deleteBannerSuccess,
  deleteBannerFailure,
} = bannersSlice.actions
export default bannersSlice.reducer
