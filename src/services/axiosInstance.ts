import axios from 'axios'
import { config } from '../config'
import { AUTH_TOKEN_STORAGE_KEY } from '../constants/authStorage'
import { attach401TokenRefresh } from './axios401RefreshInterceptor'

const axiosInstance = axios.create({
  baseURL: config.authApiBaseUrl,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

axiosInstance.interceptors.request.use((reqConfig) => {
  try {
    const token = localStorage.getItem(AUTH_TOKEN_STORAGE_KEY)
    if (token) {
      reqConfig.headers.Authorization = `Bearer ${token}`
    }
  } catch {
    // ignore storage access errors
  }
  return reqConfig
})

attach401TokenRefresh(axiosInstance)

export default axiosInstance
