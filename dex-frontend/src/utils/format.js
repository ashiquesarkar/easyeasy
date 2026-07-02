// src/utils/format.js
import { formatUnits, parseUnits } from 'viem'

/**
 * Format a BigInt/string wei value to human-readable ETH string
 * @param {bigint|string|number} value - value in wei
 * @param {number} decimals - token decimals (default 18)
 * @param {number} displayDecimals - decimal places to show
 */
export function formatToken(value, decimals = 18, displayDecimals = 6) {
  if (value === undefined || value === null || value === '') return '0'
  try {
    const str = value.toString().trim()
    let num

    // If the string already contains a decimal point, the API returned
    // a pre-formatted human-readable value — just parse it directly.
    if (str.includes('.')) {
      num = parseFloat(str)
    } else {
      // Raw integer (wei / token base units) — divide by 10^decimals
      const formatted = formatUnits(BigInt(str), decimals)
      num = parseFloat(formatted)
    }

    if (isNaN(num) || num === 0) return '0'
    if (num < 0.000001) return '<0.000001'
    return num.toLocaleString('en-US', {
      minimumFractionDigits: 0,
      maximumFractionDigits: displayDecimals,
    })
  } catch {
    return '0'
  }
}

/**
 * Parse a human-readable amount string to wei BigInt
 * @param {string} value - human readable amount
 * @param {number} decimals
 */
export function parseToken(value, decimals = 18) {
  if (!value || value === '') return 0n
  try {
    // Clamp decimal places to token's max
    const [whole, frac = ''] = String(value).split('.')
    const truncatedFrac = frac.slice(0, decimals)
    const cleaned = truncatedFrac ? `${whole}.${truncatedFrac}` : whole
    return parseUnits(cleaned, decimals)
  } catch {
    return 0n
  }
}

/**
 * Shorten an Ethereum address for display
 * @param {string} address
 * @param {number} chars - chars on each side
 */
export function shortenAddress(address, chars = 4) {
  if (!address) return ''
  if (address.length <= chars * 2 + 2) return address
  return `${address.slice(0, chars + 2)}...${address.slice(-chars)}`
}

/**
 * Format a dollar/USD amount
 */
export function formatUSD(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value))
}

/**
 * Format a transaction hash for display
 */
export function shortenTxHash(hash, chars = 6) {
  if (!hash) return ''
  return `${hash.slice(0, chars + 2)}...${hash.slice(-chars)}`
}

/**
 * Format a date from timestamp
 */
export function formatDate(timestamp) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp))
}

/**
 * Convert API balance string (already formatted) to display
 * The API returns balances as decimal strings like "1.234567"
 */
export function formatApiBalance(balance, decimals = 4) {
  if (!balance && balance !== 0) return '0'
  const num = parseFloat(balance)
  if (isNaN(num)) return '0'
  if (num === 0) return '0'
  if (num < 0.0001) return '<0.0001'
  return num.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: decimals,
  })
}
