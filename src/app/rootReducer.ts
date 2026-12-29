import { combineReducers } from '@reduxjs/toolkit'
import authReducer from '../redux/reducers/authSlice'
import categoriesReducer from '../redux/reducers/categoriesSlice'
import ordersReducer from '../redux/reducers/ordersSlice'
import productsReducer from '../redux/reducers/productsSlice'
import couponsReducer from '../redux/reducers/couponsSlice'
import membersReducer from '../redux/reducers/membersSlice'
import invitesReducer from '../redux/reducers/invitesSlice'
import customersReducer from '../redux/reducers/customersSlice'
import deliveriesReducer from '../redux/reducers/deliveriesSlice'
import bannersReducer from '../redux/reducers/bannersSlice'
import dailyEssentialsReducer from '../redux/reducers/dailyEssentialsSlice'

export const rootReducer = combineReducers({
  auth: authReducer,
  categories: categoriesReducer,
  orders: ordersReducer,
  products: productsReducer,
  coupons: couponsReducer,
  members: membersReducer,
  invites: invitesReducer,
  customers: customersReducer,
  deliveries: deliveriesReducer,
  banners: bannersReducer,
  dailyEssentials: dailyEssentialsReducer,
})

export type RootReducer = typeof rootReducer
