// src/components/WalletCard.jsx
import { useState } from 'react'
import { Copy, Check, ExternalLink, Wallet, RefreshCw } from 'lucide-react'
import { useAccount } from 'wagmi'
import { shortenAddress } from '../utils/format'
import { getAddressUrl } from '../utils/contracts'

export default function WalletCard({ sessionWalletAddress, isLoading, onCreateWallet, isCreating, hasWallet }) {
  const { address } = useAccount()
  const [copied, setCopied] = useState(false)

  const handleCopy = async (text) => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const cardStyle = {
    backgroundColor: 'rgba(26,26,46,0.85)',
    backdropFilter: 'blur(8px)',
    border: '1px solid rgba(255,255,255,0.05)',
    borderRadius: '1rem',
    padding: '1.5rem',
    position: 'relative',
    overflow: 'hidden',
  }

  if (isLoading) {
    return (
      <div style={cardStyle}>
        <div className="skeleton" style={{ height: '1.25rem', width: '8rem', borderRadius: '0.5rem', marginBottom: '1rem' }} />
        <div className="skeleton" style={{ height: '2.5rem', width: '100%', borderRadius: '0.75rem', marginBottom: '0.75rem' }} />
        <div className="skeleton" style={{ height: '1rem', width: '12rem', borderRadius: '0.5rem' }} />
      </div>
    )
  }

  return (
    <div style={cardStyle}>
      {/* Background glow */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'linear-gradient(135deg, rgba(99,102,241,0.05) 0%, rgba(147,51,234,0.05) 100%)',
      }} />

      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <div style={{
            width: '2rem', height: '2rem', borderRadius: '0.5rem',
            backgroundColor: 'rgba(99,102,241,0.2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Wallet size={16} style={{ color: '#8093ff' }} />
          </div>
          <h3 style={{ fontWeight: 600, color: 'rgba(255,255,255,0.9)', fontSize: '0.9375rem' }}>Session Wallet</h3>
        </div>
        {hasWallet && (
          <span className="badge-green" style={{ fontSize: '0.75rem', display: 'inline-flex', alignItems: 'center', gap: '0.375rem' }}>
            <span style={{
              width: '0.375rem', height: '0.375rem', borderRadius: '9999px',
              backgroundColor: '#34d399', animation: 'pulse 2s infinite',
            }} />
            Active
          </span>
        )}
      </div>

      {hasWallet ? (
        <div style={{ position: 'relative' }}>
          <div style={{
            backgroundColor: 'rgba(37,37,64,0.6)',
            border: '1px solid rgba(255,255,255,0.05)',
            borderRadius: '0.75rem', padding: '1rem',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.75rem',
            marginBottom: '0.75rem',
          }}>
            <div style={{ minWidth: 0 }}>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem', marginBottom: '0.25rem' }}>Session Wallet Address</p>
              <p style={{ fontFamily: 'monospace', fontSize: '0.8125rem', color: 'rgba(255,255,255,0.8)', wordBreak: 'break-all' }}>
                {sessionWalletAddress}
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flexShrink: 0 }}>
              <button
                id="copy-session-wallet"
                onClick={() => handleCopy(sessionWalletAddress)}
                className="btn-ghost"
                style={{ padding: '0.5rem', borderRadius: '0.5rem' }}
                title="Copy address"
              >
                {copied
                  ? <Check size={14} style={{ color: '#34d399' }} />
                  : <Copy size={14} />
                }
              </button>
              <a
                href={getAddressUrl(sessionWalletAddress)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-ghost"
                style={{ padding: '0.5rem', borderRadius: '0.5rem', textDecoration: 'none' }}
                title="View on Basescan"
              >
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)' }}>
            <span>Connected wallet</span>
            <span style={{ fontFamily: 'monospace' }}>{shortenAddress(address, 6)}</span>
          </div>
        </div>
      ) : (
        <div style={{ position: 'relative' }}>
          <div style={{ textAlign: 'center', paddingTop: '1rem', paddingBottom: '1rem' }}>
            <div style={{
              width: '4rem', height: '4rem', borderRadius: '1rem',
              backgroundColor: 'rgba(99,102,241,0.1)',
              border: '1px solid rgba(99,102,241,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 0.75rem',
            }}>
              <Wallet size={28} style={{ color: '#8093ff' }} />
            </div>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
              No Session Wallet Found
            </p>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem' }}>
              Create a smart contract wallet to start trading
            </p>
          </div>
          <button
            id="create-session-wallet"
            onClick={onCreateWallet}
            disabled={isCreating}
            className="btn-primary"
            style={{ width: '100%', marginTop: '0.75rem' }}
          >
            {isCreating ? (
              <>
                <RefreshCw size={14} className="animate-spin" />
                Creating Wallet...
              </>
            ) : (
              <>
                <Wallet size={14} />
                Create Session Wallet
              </>
            )}
          </button>
        </div>
      )}
    </div>
  )
}
