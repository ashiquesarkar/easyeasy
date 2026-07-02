// src/components/SwapForm.jsx
import { useState, useEffect } from 'react'
import { ArrowUpDown, ChevronDown, Loader2, Zap } from 'lucide-react'
import { useSwap } from '../hooks/useSwap'
import { useBalances } from '../hooks/useBalances'
import { TOKEN_LIST, FEE_TIERS } from '../config/tokens'
import { formatToken } from '../utils/format'
import TxStatus from './TxStatus'

// ─── Token Selector ──────────────────────────────────────────────────────────
function TokenSelector({ selected, onSelect, label, excludeSymbol }) {
  const [open, setOpen] = useState(false)
  const available = TOKEN_LIST.filter(t => t.symbol !== excludeSymbol)

  return (
    <div style={{ position: 'relative' }}>
      <button
        type="button"
        id={`token-selector-${label.toLowerCase()}`}
        onClick={() => setOpen(v => !v)}
        style={{
          display: 'flex', alignItems: 'center', gap: '0.5rem',
          backgroundColor: '#252540', border: '1px solid rgba(255,255,255,0.1)',
          borderRadius: '0.75rem', padding: '0.5rem 0.75rem',
          fontSize: '0.875rem', fontWeight: 600, color: '#fff',
          cursor: 'pointer', transition: 'all 0.2s',
          whiteSpace: 'nowrap',
        }}
        onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.4)'; e.currentTarget.style.backgroundColor = '#2e2e55' }}
        onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.backgroundColor = '#252540' }}
      >
        <span style={{ fontSize: '1rem' }}>{selected?.icon}</span>
        <span>{selected?.symbol}</span>
        <ChevronDown size={14} style={{ color: 'rgba(255,255,255,0.4)', transform: open ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s' }} />
      </button>

      {open && (
        <>
          <div style={{ position: 'fixed', inset: 0, zIndex: 10 }} onClick={() => setOpen(false)} />
          <div style={{
            position: 'absolute', zIndex: 20, top: 'calc(100% + 0.5rem)', left: 0,
            width: '11rem', backgroundColor: '#1a1a2e',
            border: '1px solid rgba(255,255,255,0.1)', borderRadius: '0.75rem',
            boxShadow: '0 20px 40px rgba(0,0,0,0.5)', overflow: 'hidden',
          }}>
            {available.map(token => (
              <button
                key={token.symbol}
                type="button"
                onClick={() => { onSelect(token); setOpen(false) }}
                style={{
                  display: 'flex', alignItems: 'center', gap: '0.625rem',
                  width: '100%', padding: '0.625rem 0.75rem',
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontSize: '0.875rem', textAlign: 'left', color: '#fff',
                  transition: 'background 0.15s',
                }}
                onMouseOver={e => e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)'}
                onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
              >
                <span style={{ fontSize: '1rem' }}>{token.icon}</span>
                <div>
                  <p style={{ fontWeight: 600 }}>{token.symbol}</p>
                  <p style={{ fontSize: '0.6875rem', color: 'rgba(255,255,255,0.4)' }}>{token.name}</p>
                </div>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

// ─── Main SwapForm ────────────────────────────────────────────────────────────
export default function SwapForm() {
  const { swap, isSwapping, isSuccess, isError, error, data, reset } = useSwap()
  const { getTokenBalance } = useBalances()

  const [tokenIn,      setTokenIn]      = useState(TOKEN_LIST[0])  // WETH
  const [tokenOut,     setTokenOut]     = useState(TOKEN_LIST[1])  // USDC
  const [amountIn,     setAmountIn]     = useState('')
  const [amountOutMin, setAmountOutMin] = useState('0')
  const [selectedFee,  setSelectedFee]  = useState(FEE_TIERS[1])  // 0.3%
  const [txStatus,     setTxStatus]     = useState(null)

  const balanceIn = getTokenBalance(tokenIn?.symbol)

  useEffect(() => {
    if (isSuccess) setTxStatus('success')
    if (isError)   setTxStatus('error')
  }, [isSuccess, isError])

  const handleSwap = () => {
    if (!amountIn || parseFloat(amountIn) <= 0) return
    setTxStatus('pending')
    swap({ tokenInSymbol: tokenIn.symbol, tokenOutSymbol: tokenOut.symbol, amountIn, fee: selectedFee.value, amountOutMin })
  }

  const handleFlip = () => {
    setTokenIn(tokenOut)
    setTokenOut(tokenIn)
    setAmountIn('')
    setAmountOutMin('0')
  }

  const handleMax = () => setAmountIn(formatToken(balanceIn, tokenIn?.decimals ?? 18, 8).replace(/,/g, ''))

  const handleReset = () => { reset(); setTxStatus(null); setAmountIn('') }

  const inputBoxStyle = {
    backgroundColor: 'rgba(37,37,64,0.6)',
    border: '1px solid rgba(255,255,255,0.05)',
    borderRadius: '0.75rem', padding: '1rem',
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>

      {/* From */}
      <div style={inputBoxStyle}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>You Pay</span>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
            <span>Balance: {formatToken(balanceIn, tokenIn?.decimals ?? 18, 6)}</span>
            <button type="button" onClick={handleMax}
              style={{ color: '#8093ff', fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', transition: 'color 0.15s' }}
              onMouseOver={e => e.currentTarget.style.color = '#a5b8ff'}
              onMouseOut={e => e.currentTarget.style.color = '#8093ff'}
            >MAX</button>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <TokenSelector selected={tokenIn} onSelect={setTokenIn} label="from" excludeSymbol={tokenOut?.symbol} />
          <input
            id="swap-amount-in"
            type="number" min="0" step="any"
            value={amountIn}
            onChange={e => setAmountIn(e.target.value)}
            placeholder="0.0"
            style={{
              flex: 1, background: 'transparent', textAlign: 'right',
              fontSize: '1.5rem', fontWeight: 700, color: '#fff',
              border: 'none', outline: 'none', minWidth: 0,
            }}
          />
        </div>
      </div>

      {/* Flip */}
      <div style={{ display: 'flex', justifyContent: 'center', margin: '-0.25rem 0', position: 'relative', zIndex: 10 }}>
        <button
          type="button"
          id="swap-flip-tokens"
          onClick={handleFlip}
          style={{
            width: '2.5rem', height: '2.5rem', borderRadius: '0.75rem',
            backgroundColor: '#252540', border: '1px solid rgba(255,255,255,0.1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', transition: 'all 0.2s',
          }}
          onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.4)'; e.currentTarget.style.backgroundColor = '#2e2e55' }}
          onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.backgroundColor = '#252540' }}
        >
          <ArrowUpDown size={16} style={{ color: 'rgba(255,255,255,0.5)', transition: 'color 0.2s' }} />
        </button>
      </div>

      {/* To */}
      <div style={inputBoxStyle}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
          <span style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500 }}>You Receive (est.)</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <TokenSelector selected={tokenOut} onSelect={setTokenOut} label="to" excludeSymbol={tokenIn?.symbol} />
          <input
            id="swap-amount-out-min"
            type="number" min="0" step="any"
            value={amountOutMin}
            onChange={e => setAmountOutMin(e.target.value)}
            placeholder="0.0"
            style={{
              flex: 1, background: 'transparent', textAlign: 'right',
              fontSize: '1.5rem', fontWeight: 700, color: '#fff',
              border: 'none', outline: 'none', minWidth: 0,
            }}
          />
        </div>
        <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)', textAlign: 'right', marginTop: '0.25rem' }}>
          Min. amount you'll accept
        </p>
      </div>

      {/* Fee Tiers */}
      <div>
        <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500, marginBottom: '0.5rem' }}>Fee Tier</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '0.5rem' }}>
          {FEE_TIERS.map(tier => {
            const active = selectedFee.value === tier.value
            return (
              <button
                key={tier.value}
                type="button"
                id={`fee-tier-${tier.label}`}
                onClick={() => setSelectedFee(tier)}
                style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center',
                  padding: '0.75rem', borderRadius: '0.75rem',
                  border: active ? '1px solid rgba(99,102,241,0.5)' : '1px solid rgba(255,255,255,0.05)',
                  backgroundColor: active ? 'rgba(99,102,241,0.2)' : 'rgba(37,37,64,0.4)',
                  color: active ? '#a5b8ff' : 'rgba(255,255,255,0.5)',
                  cursor: 'pointer', transition: 'all 0.2s',
                  fontSize: '0.75rem', fontWeight: 600,
                }}
                onMouseOver={e => { if (!active) { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.2)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)' } }}
                onMouseOut={e => { if (!active) { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.05)'; e.currentTarget.style.color = 'rgba(255,255,255,0.5)' } }}
              >
                <span style={{ fontSize: '0.875rem' }}>{tier.label}</span>
                <span style={{ fontSize: '0.625rem', opacity: 0.7, marginTop: '0.125rem' }}>{tier.description}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Status */}
      {txStatus && (
        <TxStatus status={txStatus} txHash={data?.txHash} error={error?.message} onClose={handleReset} />
      )}

      {/* Swap Button */}
      <button
        id="swap-submit"
        type="button"
        onClick={handleSwap}
        disabled={isSwapping || !amountIn || parseFloat(amountIn) <= 0}
        className="btn-primary"
        style={{ width: '100%', padding: '1rem 1.5rem', fontSize: '1rem' }}
      >
        {isSwapping ? (
          <><Loader2 size={18} className="animate-spin" /> Swapping...</>
        ) : (
          <><Zap size={18} /> Swap {tokenIn?.symbol} → {tokenOut?.symbol}</>
        )}
      </button>

      <p style={{ textAlign: 'center', fontSize: '0.75rem', color: 'rgba(255,255,255,0.3)' }}>
        Powered by Uniswap V3 on Base
      </p>
    </div>
  )
}
