// src/hooks/useSwap.js
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useAccount } from 'wagmi'
import { executeSwap } from '../config/api'
import { parseToken } from '../utils/format'
import { TOKENS } from '../config/tokens'
import toast from 'react-hot-toast'

export function useSwap() {
  const { address } = useAccount()
  const queryClient = useQueryClient()

  const mutation = useMutation({
    mutationFn: async ({ tokenInSymbol, tokenOutSymbol, amountIn, fee, amountOutMin }) => {
      if (!address) throw new Error('Wallet not connected')

      const tokenInInfo  = TOKENS[tokenInSymbol]
      const tokenOutInfo = TOKENS[tokenOutSymbol]

      if (!tokenInInfo)  throw new Error(`Unknown token: ${tokenInSymbol}`)
      if (!tokenOutInfo) throw new Error(`Unknown token: ${tokenOutSymbol}`)

      // Convert human-readable amounts to wei strings
      const amountInWei  = parseToken(amountIn,  tokenInInfo.decimals).toString()
      const amountOutMin0 = parseToken(amountOutMin || '0', tokenOutInfo.decimals).toString()

      const result = await executeSwap({
        userAddress:  address,
        tokenIn:      tokenInInfo.address,
        tokenOut:     tokenOutInfo.address,
        fee:          Number(fee),
        amountIn:     amountInWei,
        amountOutMin: amountOutMin0,
      })

      return result
    },
    onSuccess: (data) => {
      toast.success(`Swap successful! Tx: ${data.txHash?.slice(0, 10)}...`)
      // Refresh balances after swap
      queryClient.invalidateQueries({ queryKey: ['balances', address] })
    },
    onError: (err) => {
      toast.error(`Swap failed: ${err.message}`)
    },
  })

  return {
    swap: mutation.mutate,
    swapAsync: mutation.mutateAsync,
    isSwapping: mutation.isPending,
    isSuccess: mutation.isSuccess,
    isError: mutation.isError,
    error: mutation.error,
    data: mutation.data,
    reset: mutation.reset,
  }
}
