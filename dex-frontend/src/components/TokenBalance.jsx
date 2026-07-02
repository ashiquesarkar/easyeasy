// src/components/TokenBalance.jsx
import { formatToken } from '../utils/format'

const TOKEN_CONFIG = {
  WETH: { icon: '⟠', label: 'Wrapped ETH',    color: '#60a5fa', bg: 'rgba(96,165,250,0.12)', border: 'rgba(96,165,250,0.2)' },
  USDC: { icon: '💵', label: 'USD Coin',        color: '#22d3ee', bg: 'rgba(34,211,238,0.12)', border: 'rgba(34,211,238,0.2)' },
  DAI:  { icon: '◈',  label: 'Dai Stablecoin',  color: '#fbbf24', bg: 'rgba(251,191,36,0.12)', border: 'rgba(251,191,36,0.2)' },
  USDT: { icon: '₮',  label: 'Tether USD',      color: '#34d399', bg: 'rgba(52,211,153,0.12)', border: 'rgba(52,211,153,0.2)' },
  ETH:  { icon: 'Ξ',  label: 'Native Ether',    color: '#a78bfa', bg: 'rgba(167,139,250,0.12)', border: 'rgba(167,139,250,0.2)' },
}

export default function TokenBalance({ symbol, balance, decimals, isLoading }) {
  const cfg = TOKEN_CONFIG[symbol] || {
    icon: '●', label: symbol, color: 'rgba(255,255,255,0.7)',
    bg: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.1)',
  }

  if (isLoading) {
    return (
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '1rem', borderRadius: '0.75rem',
        backgroundColor: 'rgba(37,37,64,0.4)',
        border: '1px solid rgba(255,255,255,0.05)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="skeleton" style={{ width: '2.5rem', height: '2.5rem', borderRadius: '9999px' }} />
          <div>
            <div className="skeleton" style={{ height: '1rem', width: '3rem', borderRadius: '0.375rem', marginBottom: '0.25rem' }} />
            <div className="skeleton" style={{ height: '0.75rem', width: '5rem', borderRadius: '0.375rem' }} />
          </div>
        </div>
        <div className="skeleton" style={{ height: '1.25rem', width: '4rem', borderRadius: '0.375rem' }} />
      </div>
    )
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '1rem', borderRadius: '0.75rem',
      background: `linear-gradient(to right, ${cfg.bg}, ${cfg.bg})`,
      border: `1px solid ${cfg.border}`,
      transition: 'transform 0.2s, box-shadow 0.2s',
    }}
    onMouseOver={e => { e.currentTarget.style.transform = 'scale(1.01)' }}
    onMouseOut={e => { e.currentTarget.style.transform = 'scale(1)' }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <div style={{
          width: '2.5rem', height: '2.5rem', borderRadius: '9999px',
          backgroundColor: 'rgba(37,37,64,0.6)',
          border: '1px solid rgba(255,255,255,0.1)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.125rem',
        }}>
          {cfg.icon}
        </div>
        <div>
          <p style={{ fontWeight: 600, fontSize: '0.875rem', color: cfg.color }}>{symbol}</p>
          <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{cfg.label}</p>
        </div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <p style={{ fontWeight: 700, color: '#fff', fontSize: '1rem' }}>
          {formatToken(
            balance,
            decimals ?? (symbol === 'ETH' || symbol === 'WETH' ? 18 : symbol === 'USDC' || symbol === 'USDT' ? 6 : 18),
            symbol === 'ETH' || symbol === 'WETH' ? 6 : 4
          )}
        </p>
        <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>{symbol}</p>
      </div>
    </div>
  )
}
