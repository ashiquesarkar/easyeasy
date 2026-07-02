// src/utils/contracts.js
// SessionWallet ABI — minimal interface for withdraw operations
// The owner calls withdraw directly on their SessionWallet contract

export const SESSION_WALLET_ABI = [
  // Read
  {
    name: 'owner',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'address', name: '' }],
  },
  {
    name: 'ethBalance',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ type: 'uint256', name: '' }],
  },
  {
    name: 'getTokenBalance',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ type: 'address', name: 'token' }],
    outputs: [{ type: 'uint256', name: '' }],
  },
  // Write
  {
    name: 'withdrawETH',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [{ type: 'uint256', name: 'amount' }],
    outputs: [],
  },
  {
    name: 'withdrawToken',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [
      { type: 'address', name: 'token' },
      { type: 'uint256', name: 'amount' },
    ],
    outputs: [],
  },
  // Receive ETH
  { type: 'receive', stateMutability: 'payable' },
  // Events
  {
    name: 'Withdrawal',
    type: 'event',
    inputs: [
      { type: 'address', name: 'token', indexed: true },
      { type: 'uint256', name: 'amount', indexed: false },
      { type: 'address', name: 'to', indexed: true },
    ],
  },
]

export const FACTORY_ABI = [
  {
    name: 'getWallet',
    type: 'function',
    stateMutability: 'view',
    inputs: [{ type: 'address', name: 'user' }],
    outputs: [{ type: 'address', name: 'wallet' }],
  },
  {
    name: 'createWallet',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [],
    outputs: [{ type: 'address', name: 'wallet' }],
  },
]

export const BASE_EXPLORER = 'https://basescan.org'

export function getTxUrl(hash) {
  return `${BASE_EXPLORER}/tx/${hash}`
}

export function getAddressUrl(address) {
  return `${BASE_EXPLORER}/address/${address}`
}
