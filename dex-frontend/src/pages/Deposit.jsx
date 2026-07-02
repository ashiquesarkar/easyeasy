// src/pages/Deposit.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAccount, useSendTransaction, useBalance } from 'wagmi'
import { parseEther } from 'viem'
import { Download, Loader2, ArrowRight, InfoIcon } from 'lucide-react'
import { useSessionWallet } from '../hooks/useSessionWallet'
import TxStatus from '../components/TxStatus'
import { formatApiBalance } from '../utils/format'
import toast from 'react-hot-toast'

const inputBoxStyle = {
  backgroundColor: 'rgba(37,37,64,0.6)',
  border: '1px solid rgba(255,255,255,0.05)',
  borderRadius: '0.75rem', padding: '1rem', marginBottom: '1.5rem',
}

export default function Deposit() {
  const { address, isConnected } = useAccount()
  const navigate = useNavigate()
  const { sessionWalletAddress, hasWallet } = useSessionWallet()

  const [amount, setAmount] = useState('')
  const [txStatus, setTxStatus] = useState(null)

  const { data: ethBalance, refetch: refetchBalance } = useBalance({ address })
  const { sendTransaction, isPending, isSuccess, isError, error, data: hash, reset } = useSendTransaction()

  useEffect(() => {
    if (!isConnected) navigate('/')
  }, [isConnected, navigate])

  useEffect(() => {
    if (isSuccess) {
      setTxStatus('success')
      refetchBalance()
      toast.success('Deposit successful!')
    }
    if (isError) {
      setTxStatus('error')
      toast.error(error?.shortMessage || 'Deposit failed')
    }
  }, [isSuccess, isError, error, refetchBalance])

  if (!isConnected) return null

  const handleDeposit = () => {
    if (!amount || parseFloat(amount) <= 0) return
    if (!sessionWalletAddress) return
    setTxStatus('pending')
    sendTransaction({ to: sessionWalletAddress, value: parseEther(amount) })
  }

  const handleMax = () => {
    if (ethBalance?.formatted) {
      const max = parseFloat(ethBalance.formatted) - 0.001
      if (max > 0) setAmount(max.toFixed(6))
    }
  }

  return (
    <div className="page-container" style={{ paddingTop: '3rem', paddingBottom: '3rem', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '28rem' }}>
        {!hasWallet ? (
          <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '1rem' }}>No Session Wallet</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
              You need a SessionWallet to deposit funds. Please go to the dashboard to create one.
            </p>
            <button onClick={() => navigate('/dashboard')} className="btn-primary" style={{ width: '100%' }}>
              Go to Dashboard
            </button>
          </div>
        ) : (
          <div className="card" style={{ padding: '1.5rem', boxShadow: '0 0 30px rgba(96,165,250,0.15)' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div style={{
                width: '2.5rem', height: '2.5rem', borderRadius: '0.75rem',
                backgroundColor: 'rgba(96,165,250,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Download style={{ color: '#60a5fa' }} size={20} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>Deposit ETH</h2>
                <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.5)' }}>Send ETH to your SessionWallet</p>
              </div>
            </div>

            {/* Input */}
            <div style={inputBoxStyle}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>Amount to deposit</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
                  <span>Balance: {formatApiBalance(ethBalance?.formatted, 4)} ETH</span>
                  <button onClick={handleMax}
                    style={{ color: '#60a5fa', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.15s' }}
                    onMouseOver={e => e.currentTarget.style.color = '#93c5fd'}
                    onMouseOut={e => e.currentTarget.style.color = '#60a5fa'}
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

            {/* Destination */}
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '1rem', backgroundColor: 'rgba(37,37,64,0.3)',
              borderRadius: '0.75rem', border: '1px solid rgba(255,255,255,0.05)',
              marginBottom: '1.5rem', fontSize: '0.875rem',
            }}>
              <span style={{ color: 'rgba(255,255,255,0.5)' }}>Destination (SessionWallet)</span>
              <span style={{ fontFamily: 'monospace', color: 'rgba(255,255,255,0.9)', fontSize: '0.8125rem' }}>
                {sessionWalletAddress.slice(0, 6)}...{sessionWalletAddress.slice(-4)}
              </span>
            </div>

            {/* Info note */}
            <div style={{
              display: 'flex', alignItems: 'flex-start', gap: '0.5rem',
              padding: '0.75rem', backgroundColor: 'rgba(96,165,250,0.08)',
              border: '1px solid rgba(96,165,250,0.15)', borderRadius: '0.75rem',
              marginBottom: '1.5rem',
            }}>
              <InfoIcon size={14} style={{ color: '#60a5fa', marginTop: '0.125rem', flexShrink: 0 }} />
              <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.5 }}>
                This sends ETH directly from your wallet to your SessionWallet. Gas fees apply from your connected wallet.
              </p>
            </div>

            {/* TxStatus */}
            {txStatus && (
              <div style={{ marginBottom: '1.5rem' }}>
                <TxStatus
                  status={txStatus}
                  txHash={hash}
                  error={error?.shortMessage || error?.message}
                  onClose={() => { setTxStatus(null); reset(); setAmount('') }}
                />
              </div>
            )}

            <button
              onClick={handleDeposit}
              disabled={isPending || !amount || parseFloat(amount) <= 0}
              className="btn-primary"
              style={{
                width: '100%', padding: '1rem 1.5rem', fontSize: '1rem',
                background: 'linear-gradient(to right, #3b82f6, #6366f1)',
              }}
              onMouseOver={e => { if (!e.currentTarget.disabled) e.currentTarget.style.background = 'linear-gradient(to right, #60a5fa, #8093ff)' }}
              onMouseOut={e => e.currentTarget.style.background = 'linear-gradient(to right, #3b82f6, #6366f1)'}
            >
              {isPending
                ? <><Loader2 size={20} className="animate-spin" /> Sending...</>
                : <>Deposit ETH <ArrowRight size={20} /></>
              }
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
