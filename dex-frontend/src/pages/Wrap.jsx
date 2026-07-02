// src/pages/Wrap.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAccount } from 'wagmi'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Zap, Loader2, ArrowRight, ArrowDown } from 'lucide-react'
import { useSessionWallet } from '../hooks/useSessionWallet'
import { useBalances } from '../hooks/useBalances'
import { wrapEth } from '../config/api'
import TxStatus from '../components/TxStatus'
import { formatToken, parseToken } from '../utils/format'
import toast from 'react-hot-toast'

const inputBoxStyle = {
  backgroundColor: 'rgba(37,37,64,0.6)',
  border: '1px solid rgba(255,255,255,0.05)',
  borderRadius: '0.75rem', padding: '1rem', marginBottom: '1.5rem',
}

export default function Wrap() {
  const { address, isConnected } = useAccount()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const { hasWallet } = useSessionWallet()
  const { ethBalance, getTokenBalance } = useBalances()

  const wethBalance = getTokenBalance('WETH')

  const [amount, setAmount] = useState('')
  const [txStatus, setTxStatus] = useState(null)
  const [txHash, setTxHash] = useState(null)
  const [errorMsg, setErrorMsg] = useState(null)

  const wrapMutation = useMutation({
    mutationFn: async (amountIn) => {
      if (!address) throw new Error('Not connected')
      const weiAmount = parseToken(amountIn, 18).toString()
      return wrapEth(address, weiAmount)
    },
    onSuccess: (data) => {
      setTxStatus('success')
      setTxHash(data.txHash)
      toast.success('Successfully wrapped ETH!')
      queryClient.invalidateQueries({ queryKey: ['balances', address] })
    },
    onError: (err) => {
      setTxStatus('error')
      setErrorMsg(err.message)
      toast.error('Failed to wrap ETH')
    },
  })

  if (!isConnected) { navigate('/'); return null }

  const handleWrap = () => {
    if (!amount || parseFloat(amount) <= 0) return
    setTxStatus('pending')
    setTxHash(null)
    setErrorMsg(null)
    wrapMutation.mutate(amount)
  }

  const handleMax = () => {
    if (ethBalance) setAmount(formatToken(ethBalance, 18, 8).replace(/,/g, ''))
  }

  return (
    <div className="page-container" style={{ paddingTop: '3rem', paddingBottom: '3rem', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '28rem' }}>
        {!hasWallet ? (
          <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '1rem' }}>No Session Wallet</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
              You need a SessionWallet to wrap ETH. Please go to the dashboard to create one.
            </p>
            <button onClick={() => navigate('/dashboard')} className="btn-primary" style={{ width: '100%' }}>
              Go to Dashboard
            </button>
          </div>
        ) : (
          <div className="card" style={{ padding: '1.5rem', boxShadow: '0 0 30px rgba(167,139,250,0.15)' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div style={{
                width: '2.5rem', height: '2.5rem', borderRadius: '0.75rem',
                backgroundColor: 'rgba(167,139,250,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Zap style={{ color: '#a78bfa' }} size={20} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>Wrap ETH</h2>
                <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.5)' }}>Convert ETH to WETH for swapping</p>
              </div>
            </div>

            {/* ETH Input */}
            <div style={inputBoxStyle}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>Amount to wrap</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
                  <span>Balance: {formatToken(ethBalance, 18, 6)} ETH</span>
                  <button onClick={handleMax}
                    style={{ color: '#a78bfa', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.15s' }}
                    onMouseOver={e => e.currentTarget.style.color = '#c4b5fd'}
                    onMouseOut={e => e.currentTarget.style.color = '#a78bfa'}
                  >MAX</button>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{
                  display: 'flex', alignItems: 'center', gap: '0.5rem',
                  backgroundColor: '#252540', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '0.75rem', padding: '0.5rem 0.75rem',
                  fontSize: '0.875rem', fontWeight: 600, color: '#fff', whiteSpace: 'nowrap',
                }}>
                  <span style={{ fontSize: '1.125rem' }}>Ξ</span>
                  <span>ETH</span>
                </div>
                <input
                  type="number" min="0" step="any"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="0.0"
                  style={{
                    flex: 1, background: 'transparent', textAlign: 'right',
                    fontSize: '1.5rem', fontWeight: 700, color: '#fff',
                    border: 'none', outline: 'none', minWidth: 0,
                  }}
                />
              </div>
            </div>

            {/* Arrow */}
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.75rem', marginTop: '-0.25rem' }}>
              <div style={{
                width: '2rem', height: '2rem', borderRadius: '9999px',
                backgroundColor: '#1a1a2e', border: '1px solid rgba(167,139,250,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <ArrowDown size={14} style={{ color: '#a78bfa' }} />
              </div>
            </div>

            {/* WETH Balance */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '1rem', backgroundColor: 'rgba(37,37,64,0.3)',
              borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.05)',
              marginBottom: '1.5rem', fontSize: '0.875rem',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span style={{ fontSize: '1rem' }}>⟠</span>
                <span style={{ color: 'rgba(255,255,255,0.5)' }}>WETH Balance (after wrap)</span>
              </div>
              <span style={{ fontWeight: 600, color: '#60a5fa' }}>
                {formatToken(wethBalance, 18, 6)} WETH
              </span>
            </div>

            {/* TxStatus */}
            {txStatus && (
              <div style={{ marginBottom: '1.5rem' }}>
                <TxStatus
                  status={txStatus}
                  txHash={txHash}
                  error={errorMsg}
                  onClose={() => { setTxStatus(null); wrapMutation.reset(); setAmount('') }}
                />
              </div>
            )}

            <button
              onClick={handleWrap}
              disabled={wrapMutation.isPending || !amount || parseFloat(amount) <= 0}
              className="btn-primary"
              style={{
                width: '100%', padding: '1rem 1.5rem', fontSize: '1rem',
                background: 'linear-gradient(to right, #9333ea, #6366f1)',
              }}
              onMouseOver={e => { if (!e.currentTarget.disabled) e.currentTarget.style.background = 'linear-gradient(to right, #a855f7, #8093ff)' }}
              onMouseOut={e => e.currentTarget.style.background = 'linear-gradient(to right, #9333ea, #6366f1)'}
            >
              {wrapMutation.isPending
                ? <><Loader2 size={20} className="animate-spin" /> Wrapping...</>
                : <>Wrap ETH → WETH <ArrowRight size={20} /></>
              }
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
