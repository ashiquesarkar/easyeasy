// src/config/tokens.js

export const TOKENS = {
  WETH: {
    address: '0x4200000000000000000000000000000000000006',
    symbol: 'WETH',
    name: 'Wrapped Ether',
    decimals: 18,
    icon: '⟠',
    color: '#627EEA',
  },
  USDC: {
    address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913',
    symbol: 'USDC',
    name: 'USD Coin',
    decimals: 6,
    icon: '💵',
    color: '#2775CA',
  },
  DAI: {
    address: '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb',
    symbol: 'DAI',
    name: 'Dai Stablecoin',
    decimals: 18,
    icon: '◈',
    color: '#F5AC37',
  },
  USDT: {
    address: '0xfde4C96c8593536E31F229EA8f37b2ADa2699bb2',
    symbol: 'USDT',
    name: 'Tether USD',
    decimals: 6,
    icon: '₮',
    color: '#26A17B',
  },
}

export const TOKEN_LIST = Object.values(TOKENS)

export const FEE_TIERS = [
  { label: '0.05%', value: 500,   description: 'Best for stable pairs' },
  { label: '0.3%',  value: 3000,  description: 'Best for most pairs' },
  { label: '1%',    value: 10000, description: 'Best for exotic pairs' },
]

export const FACTORY_ADDRESS = import.meta.env.VITE_FACTORY_ADDRESS
export const CHAIN_ID = Number(import.meta.env.VITE_CHAIN_ID) || 8453
