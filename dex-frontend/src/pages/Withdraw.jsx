// src/pages/Withdraw.jsx
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAccount, useWriteContract, useWaitForTransactionReceipt } from 'wagmi'
import { Upload, Loader2, ArrowRight, ChevronDown } from 'lucide-react'
import { useSessionWallet } from '../hooks/useSessionWallet'
import { useBalances } from '../hooks/useBalances'
import { TOKEN_LIST } from '../config/tokens'
import { SESSION_WALLET_ABI } from '../utils/contracts'
import { formatToken, parseToken } from '../utils/format'
import TxStatus from '../components/TxStatus'
import toast from 'react-hot-toast'

// ETH + all tokens
const ALL_ASSETS = [
  { symbol: 'ETH', name: 'Native Ether', icon: 'Ξ', decimals: 18, address: null },
  ...TOKEN_LIST,
]

const inputBoxStyle = {
  backgroundColor: 'rgba(37,37,64,0.6)',
  border: '1px solid rgba(255,255,255,0.05)',
  borderRadius: '0.75rem', padding: '1rem', marginBottom: '1.5rem',
}

export default function Withdraw() {
  const { address, isConnected } = useAccount()
  const navigate = useNavigate()
  const { sessionWalletAddress, hasWallet } = useSessionWallet()
  const { ethBalance, getTokenBalance, refetch: refetchBalances } = useBalances()

  const [selectedAsset, setSelectedAsset] = useState(ALL_ASSETS[0])
  const [amount, setAmount] = useState('')
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [txStatus, setTxStatus] = useState(null)

  const {
    writeContract, isPending, data: hash,
    isError, error, reset,
  } = useWriteContract()

  // Wait for tx confirmation
  const { isSuccess } = useWaitForTransactionReceipt({ hash })

  const isEth = selectedAsset.symbol === 'ETH'
  const currentBalance = isEth ? ethBalance : getTokenBalance(selectedAsset.symbol)

  useEffect(() => {
    if (!isConnected) navigate('/')
  }, [isConnected, navigate])

  useEffect(() => {
    if (isSuccess) {
      setTxStatus('success')
      toast.success('Withdrawal successful!')
      refetchBalances()
    }
  }, [isSuccess, refetchBalances])

  useEffect(() => {
    if (isError) {
      setTxStatus('error')
      toast.error(error?.shortMessage || 'Withdrawal failed')
    }
  }, [isError, error])

  if (!isConnected) return null

  const handleWithdraw = () => {
    if (!amount || parseFloat(amount) <= 0) return
    if (!sessionWalletAddress) return
    setTxStatus('pending')
    const weiAmount = parseToken(amount, selectedAsset.decimals)
    if (isEth) {
      writeContract({ address: sessionWalletAddress, abi: SESSION_WALLET_ABI, functionName: 'withdrawETH', args: [weiAmount] })
    } else {
      writeContract({ address: sessionWalletAddress, abi: SESSION_WALLET_ABI, functionName: 'withdrawToken', args: [selectedAsset.address, weiAmount] })
    }
  }

  const handleMax = () => {
    const dec = selectedAsset.decimals ?? 18
    if (currentBalance) setAmount(formatToken(currentBalance, dec, 8).replace(/,/g, ''))
  }

  return (
    <div className="page-container" style={{ paddingTop: '3rem', paddingBottom: '3rem', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '28rem' }}>
        {!hasWallet ? (
          <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '1rem' }}>No Session Wallet</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
              You need a SessionWallet to withdraw funds. Please go to the dashboard to create one.
            </p>
            <button onClick={() => navigate('/dashboard')} className="btn-primary" style={{ width: '100%' }}>
              Go to Dashboard
            </button>
          </div>
        ) : (
          <div className="card" style={{ padding: '1.5rem', boxShadow: '0 0 30px rgba(52,211,153,0.12)' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
              <div style={{
                width: '2.5rem', height: '2.5rem', borderRadius: '0.75rem',
                backgroundColor: 'rgba(52,211,153,0.2)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                <Upload style={{ color: '#34d399' }} size={20} />
              </div>
              <div>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>Withdraw Funds</h2>
                <p style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.5)' }}>Move funds to your personal wallet</p>
              </div>
            </div>

            {/* Asset + Amount Input */}
            <div style={inputBoxStyle}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>Asset and Amount</span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
                  <span>Balance: {formatToken(currentBalance, selectedAsset.decimals ?? 18, 4)} {selectedAsset.symbol}</span>
                  <button onClick={handleMax}
                    style={{ color: '#34d399', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.15s' }}
                    onMouseOver={e => e.currentTarget.style.color = '#6ee7b7'}
                    onMouseOut={e => e.currentTarget.style.color = '#34d399'}
                  >MAX</button>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                {/* Token Dropdown */}
                <div style={{ position: 'relative' }}>
                  <button
                    type="button"
                    onClick={() => setDropdownOpen(v => !v)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.5rem',
                      backgroundColor: '#252540', border: '1px solid rgba(255,255,255,0.1)',
                      borderRadius: '0.75rem', padding: '0.5rem 0.75rem',
                      fontSize: '0.875rem', fontWeight: 600, color: '#fff',
                      cursor: 'pointer', transition: 'all 0.2s', whiteSpace: 'nowrap',
                    }}
                    onMouseOver={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'}
                    onMouseOut={e => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
                  >
                    <span style={{ fontSize: '1rem' }}>{selectedAsset.icon}</span>
                    <span>{selectedAsset.symbol}</span>
                    <ChevronDown size={14} style={{ color: 'rgba(255,255,255,0.4)', transform: dropdownOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }} />
                  </button>

                  {dropdownOpen && (
                    <>
                      <div style={{ position: 'fixed', inset: 0, zIndex: 10 }} onClick={() => setDropdownOpen(false)} />
                      <div style={{
                        position: 'absolute', zIndex: 20, top: 'calc(100% + 0.5rem)', left: 0,
                        width: '12rem', backgroundColor: '#1a1a2e',
                        border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem',
                        boxShadow: '0 20px 40px rgba(0,0,0,0.5)', overflow: 'hidden',
                      }}>
                        {ALL_ASSETS.map(asset => (
                          <button
                            key={asset.symbol}
                            type="button"
                            onClick={() => {
                              setSelectedAsset(asset)
                              setDropdownOpen(false)
                              setAmount('')
                              setTxStatus(null)
                              reset()
                            }}
                            style={{
                              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                              width: '100%', padding: '0.625rem 0.75rem',
                              background: 'none', border: 'none', cursor: 'pointer',
                              fontSize: '0.875rem', color: '#fff', transition: 'background 0.15s',
                            }}
                            onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                            onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <span style={{ fontSize: '1rem' }}>{asset.icon}</span>
                              <span style={{ fontWeight: 600 }}>{asset.symbol}</span>
                            </div>
                            <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
                              {formatToken(asset.symbol === 'ETH' ? ethBalance : getTokenBalance(asset.symbol), asset.decimals ?? 18, 4)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </>
                  )}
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
              <span style={{ color: 'rgba(255,255,255,0.5)' }}>Destination</span>
              <span style={{ fontFamily: 'monospace', color: 'rgba(255,255,255,0.9)', fontSize: '0.8125rem' }}>
                {address?.slice(0, 6)}...{address?.slice(-4)} (You)
              </span>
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
              onClick={handleWithdraw}
              disabled={isPending || !amount || parseFloat(amount) <= 0}
              className="btn-primary"
              style={{
                width: '100%', padding: '1rem 1.5rem', fontSize: '1rem',
                background: 'linear-gradient(to right, #059669, #0891b2)',
              }}
              onMouseOver={e => { if (!e.currentTarget.disabled) e.currentTarget.style.background = 'linear-gradient(to right, #10b981, #06b6d4)' }}
              onMouseOut={e => e.currentTarget.style.background = 'linear-gradient(to right, #059669, #0891b2)'}
            >
              {isPending
                ? <><Loader2 size={20} className="animate-spin" /> Confirm in Wallet...</>
                : <>Withdraw {selectedAsset.symbol} <ArrowRight size={20} /></>
              }
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
