// src/hooks/useSessionWallet.js
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { useAccount } from 'wagmi'
import { createWallet, getWallet } from '../config/api'
import toast from 'react-hot-toast'

export function useSessionWallet() {
  const { address, isConnected } = useAccount()
  const queryClient = useQueryClient()

  const walletQuery = useQuery({
    queryKey: ['sessionWallet', address],
    queryFn: () => getWallet(address),
    enabled: !!address && isConnected,
    staleTime: 30_000,
    retry: 1,
    select: (data) => data,
  })

  const createMutation = useMutation({
    mutationFn: () => createWallet(address),
    onSuccess: (data) => {
      toast.success(`Session wallet created: ${data.walletAddress?.slice(0, 8)}...`)
      queryClient.invalidateQueries({ queryKey: ['sessionWallet', address] })
      queryClient.invalidateQueries({ queryKey: ['balances', address] })
    },
    onError: (err) => {
      toast.error(`Failed to create wallet: ${err.message}`)
    },
  })

  const sessionWalletAddress =
    walletQuery.data?.walletAddress || null

  const hasWallet = !!sessionWalletAddress

  return {
    sessionWalletAddress,
    hasWallet,
    isLoading: walletQuery.isLoading,
    isError: walletQuery.isError,
    error: walletQuery.error,
    refetch: walletQuery.refetch,
    createWallet: createMutation.mutate,
    isCreating: createMutation.isPending,
  }
}
