// src/config/api.js
import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://139.59.24.177'
const API_KEY = import.meta.env.VITE_API_KEY

if (!API_KEY) {
  console.warn('[API] VITE_API_KEY is not set in .env')
}

export const api = axios.create({
  baseURL: API_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
    'x-api-key': API_KEY,
  },
})

// Request interceptor — log in dev
api.interceptors.request.use((config) => {
  if (import.meta.env.DEV) {
    console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`, config.data || '')
  }
  return config
})

// Response interceptor — normalize errors
api.interceptors.response.use(
  (res) => res,
  (err) => {
    const message =
      err.response?.data?.message ||
      err.response?.data?.error ||
      err.message ||
      'Something went wrong'
    return Promise.reject(new Error(message))
  }
)

// ─── API Methods ──────────────────────────────────────────────────────────────

/** Create or retrieve a session wallet for a user address */
export const createWallet = (userAddress) =>
  api.post('/wallet/create', { userAddress }).then((r) => r.data)

/** Get wallet info (address + all balances) */
export const getWallet = (userAddress) =>
  api.get(`/wallet/${userAddress}`).then((r) => r.data)

/** Wrap ETH → WETH via backend */
export const wrapEth = (userAddress, amount) =>
  api.post('/wrap', { userAddress, amount }).then((r) => r.data)

/** Execute a swap via backend operator */
export const executeSwap = ({ userAddress, tokenIn, tokenOut, fee, amountIn, amountOutMin }) =>
  api.post('/swap', { userAddress, tokenIn, tokenOut, fee, amountIn, amountOutMin }).then((r) => r.data)

/** List all supported tokens */
export const listTokens = () =>
  api.get('/tokens/list').then((r) => r.data)
