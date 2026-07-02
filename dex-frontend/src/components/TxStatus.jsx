// src/components/TxStatus.jsx
import { CheckCircle, XCircle, Loader2, ExternalLink } from 'lucide-react'
import { getTxUrl } from '../utils/contracts'
import { shortenTxHash } from '../utils/format'

export default function TxStatus({ status, txHash, error, onClose }) {
  if (!status) return null

  const configs = {
    pending: {
      icon: <Loader2 size={20} className="animate-spin" style={{ color: '#fbbf24' }} />,
      bg: 'rgba(245,158,11,0.1)',
      border: 'rgba(245,158,11,0.2)',
      title: 'Transaction Pending',
      message: 'Waiting for confirmation on Base...',
      textColor: '#fbbf24',
    },
    success: {
      icon: <CheckCircle size={20} style={{ color: '#34d399' }} />,
      bg: 'rgba(16,185,129,0.1)',
      border: 'rgba(16,185,129,0.2)',
      title: 'Transaction Confirmed!',
      message: 'Your transaction was successful.',
      textColor: '#34d399',
    },
    error: {
      icon: <XCircle size={20} style={{ color: '#f87171' }} />,
      bg: 'rgba(239,68,68,0.1)',
      border: 'rgba(239,68,68,0.2)',
      title: 'Transaction Failed',
      message: error || 'Something went wrong. Please try again.',
      textColor: '#f87171',
    },
  }

  const cfg = configs[status]
  if (!cfg) return null

  return (
    <div
      style={{
        borderRadius: '0.75rem',
        border: `1px solid ${cfg.border}`,
        backgroundColor: cfg.bg,
        padding: '1rem',
        transition: 'all 0.3s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '0.75rem' }}>
        <div style={{ flexShrink: 0, marginTop: '0.125rem' }}>{cfg.icon}</div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ fontWeight: 600, fontSize: '0.875rem', color: cfg.textColor }}>
            {cfg.title}
          </p>
          <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.75rem', marginTop: '0.125rem' }}>
            {cfg.message}
          </p>
          {txHash && (
            <a
              href={getTxUrl(txHash)}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '0.25rem',
                marginTop: '0.5rem',
                fontSize: '0.75rem',
                color: '#8093ff',
                textDecoration: 'none',
              }}
            >
              <span style={{ fontFamily: 'monospace' }}>{shortenTxHash(txHash)}</span>
              <ExternalLink size={10} />
              <span>View on Basescan</span>
            </a>
          )}
        </div>
        {onClose && (
          <button
            onClick={onClose}
            style={{
              color: 'rgba(255,255,255,0.3)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              flexShrink: 0,
              transition: 'color 0.2s',
            }}
            onMouseOver={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.6)')}
            onMouseOut={(e) => (e.currentTarget.style.color = 'rgba(255,255,255,0.3)')}
          >
            <XCircle size={16} />
          </button>
        )}
      </div>
    </div>
  )
}
