import { createSlice, type PayloadAction } from '@reduxjs/toolkit'
import type { DailyEssentialsState, EssentialProduct } from '../../pages/dailyEssentials/dailyEssentialsTypes'
import { asyncState } from '../../types/common'

const initialState: DailyEssentialsState = {
  list: asyncState([]),
  search: asyncState([]),
  toggling: [],
  toggleError: null,
}

export type ToggleEssentialRequest = { product: EssentialProduct; on: boolean }

const dailyEssentialsSlice = createSlice({
  name: 'dailyEssentials',
  initialState,
  reducers: {
    fetchEssentialsRequest: (state) => {
      state.list.pending = true
      state.list.error = null
    },
    fetchEssentialsSuccess: (state, action: PayloadAction<EssentialProduct[]>) => {
      state.list.pending = false
      state.list.data = action.payload
    },
    fetchEssentialsFailure: (state, action: PayloadAction<string>) => {
      state.list.pending = false
      state.list.error = action.payload
    },

    searchProductsRequest: (state, _action: PayloadAction<string>) => {
      state.search.pending = true
      state.search.error = null
    },
    searchProductsSuccess: (state, action: PayloadAction<EssentialProduct[]>) => {
      state.search.pending = false
      state.search.data = action.payload
    },
    searchProductsFailure: (state, action: PayloadAction<string>) => {
      state.search.pending = false
      state.search.error = action.payload
    },
    clearSearch: (state) => {
      state.search = asyncState([])
    },

    toggleEssentialRequest: (state, action: PayloadAction<ToggleEssentialRequest>) => {
      state.toggling.push(action.payload.product.id)
      state.toggleError = null
    },
    toggleEssentialSuccess: (state, action: PayloadAction<ToggleEssentialRequest>) => {
      const { product, on } = action.payload
      state.toggling = state.toggling.filter((id) => id !== product.id)
      if (on) {
        // Newly added products go to the end, like in the app.
        state.list.data.push({ ...product, dailyEssential: true })
        state.search.data = state.search.data.filter((p) => p.id !== product.id)
      } else {
        state.list.data = state.list.data.filter((p) => p.id !== product.id)
      }
    },
    toggleEssentialFailure: (state, action: PayloadAction<{ productId: number; error: string }>) => {
      state.toggling = state.toggling.filter((id) => id !== action.payload.productId)
      state.toggleError = action.payload.error
    },
  },
})

export const {
  fetchEssentialsRequest,
  fetchEssentialsSuccess,
  fetchEssentialsFailure,
  searchProductsRequest,
  searchProductsSuccess,
  searchProductsFailure,
  clearSearch,
  toggleEssentialRequest,
  toggleEssentialSuccess,
  toggleEssentialFailure,
} = dailyEssentialsSlice.actions
export default dailyEssentialsSlice.reducer
