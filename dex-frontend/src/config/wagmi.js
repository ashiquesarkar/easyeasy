// src/config/wagmi.js
import { getDefaultConfig } from '@rainbow-me/rainbowkit'
import { base } from 'wagmi/chains'

// Get WalletConnect project ID from env
// Get a free one at https://cloud.walletconnect.com/
const WC_PROJECT_ID =
  import.meta.env.VITE_WC_PROJECT_ID ||
  'b56e18d47c72ab683b10814fe9495694' // public fallback — replace in production!

export const config = getDefaultConfig({
  appName: 'SessionWallet DEX',
  appDescription: 'Your personal DEX wallet on Base blockchain',
  appUrl: typeof window !== 'undefined' ? window.location.origin : 'https://sessiondex.app',
  appIcon: '/logo.png',
  projectId: WC_PROJECT_ID,
  chains: [base],
  ssr: false,
})
