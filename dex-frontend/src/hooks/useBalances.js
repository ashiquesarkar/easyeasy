// src/hooks/useBalances.js
import { useQuery } from '@tanstack/react-query'
import { useAccount } from 'wagmi'
import { getWallet } from '../config/api'

export function useBalances() {
  const { address, isConnected } = useAccount()

  const query = useQuery({
    queryKey: ['balances', address],
    queryFn: () => getWallet(address),
    enabled: !!address && isConnected,
    refetchInterval: 15_000, // auto-refresh every 15s
    staleTime: 10_000,
    retry: 2,
    select: (data) => ({
      walletAddress: data.walletAddress,
      ethBalance: data.ethBalance ?? '0',
      tokenBalances: data.tokenBalances ?? [],
    }),
  })

  const getTokenBalance = (symbolOrAddress) => {
    if (!query.data?.tokenBalances) return '0'
    const token = query.data.tokenBalances.find(
      (t) =>
        t.symbol?.toUpperCase() === symbolOrAddress?.toUpperCase() ||
        t.token?.toLowerCase() === symbolOrAddress?.toLowerCase()
    )
    return token?.balance ?? '0'
  }

  return {
    walletAddress: query.data?.walletAddress,
    ethBalance: query.data?.ethBalance ?? '0',
    tokenBalances: query.data?.tokenBalances ?? [],
    getTokenBalance,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    isError: query.isError,
    error: query.error,
    refetch: query.refetch,
  }
}
