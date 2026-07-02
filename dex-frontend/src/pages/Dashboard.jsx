// src/pages/Dashboard.jsx
import { useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAccount } from 'wagmi'
import { ArrowLeftRight, Zap, Download, Upload, AlertCircle, RefreshCw } from 'lucide-react'
import WalletCard from '../components/WalletCard'
import TokenBalance from '../components/TokenBalance'
import { useSessionWallet } from '../hooks/useSessionWallet'
import { useBalances } from '../hooks/useBalances'

const quickActions = [
  { to: '/deposit',  icon: Download,       label: 'Deposit',  desc: 'Add funds',         color: '#60a5fa', bg: 'rgba(96,165,250,0.1)',  hoverBg: 'rgba(96,165,250,0.18)' },
  { to: '/wrap',     icon: Zap,            label: 'Wrap ETH', desc: 'ETH → WETH',        color: '#a78bfa', bg: 'rgba(167,139,250,0.1)', hoverBg: 'rgba(167,139,250,0.18)' },
  { to: '/swap',     icon: ArrowLeftRight, label: 'Swap',     desc: 'Trade tokens',       color: '#8093ff', bg: 'rgba(99,102,241,0.1)',  hoverBg: 'rgba(99,102,241,0.18)' },
  { to: '/withdraw', icon: Upload,         label: 'Withdraw', desc: 'To your wallet',     color: '#34d399', bg: 'rgba(52,211,153,0.1)',  hoverBg: 'rgba(52,211,153,0.18)' },
]

export default function Dashboard() {
  const { isConnected } = useAccount()
  const navigate = useNavigate()

  const {
    sessionWalletAddress, hasWallet,
    isLoading: isLoadingWallet, createWallet, isCreating,
  } = useSessionWallet()

  const {
    ethBalance, tokenBalances,
    isLoading: isLoadingBalances, isFetching, refetch,
  } = useBalances()

  useEffect(() => {
    if (!isConnected) navigate('/')
  }, [isConnected, navigate])

  if (!isConnected) return null

  return (
    <div className="page-container" style={{ paddingTop: '2rem', paddingBottom: '2rem', maxWidth: '56rem' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: '1.875rem', fontWeight: 700, color: '#fff' }}>Dashboard</h1>
          <p style={{ color: 'rgba(255,255,255,0.5)', marginTop: '0.25rem' }}>Manage your SessionWallet and balances</p>
        </div>
        {hasWallet && (
          <button
            onClick={() => refetch()}
            disabled={isFetching}
            className="btn-ghost"
            title="Refresh balances"
          >
            <RefreshCw size={16} className={isFetching ? 'animate-spin' : ''} />
            <span>{isFetching ? 'Refreshing...' : 'Refresh'}</span>
          </button>
        )}
      </div>

      {/* Grid */}
      <div style={{ display: 'grid', gap: '1.5rem' }} className="dashboard-grid">
        {/* Left: Wallet Card + Quick Actions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <WalletCard
            sessionWalletAddress={sessionWalletAddress}
            isLoading={isLoadingWallet}
            hasWallet={hasWallet}
            onCreateWallet={createWallet}
            isCreating={isCreating}
          />

          {hasWallet && (
            <div className="card" style={{ padding: '1.5rem' }}>
              <h3 style={{ fontWeight: 600, color: 'rgba(255,255,255,0.9)', marginBottom: '1rem', fontSize: '0.9375rem' }}>
                Quick Actions
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '0.75rem' }}>
                {quickActions.map(action => (
                  <Link
                    key={action.label}
                    to={action.to}
                    style={{
                      padding: '1rem', borderRadius: '0.75rem',
                      border: '1px solid rgba(255,255,255,0.05)',
                      backgroundColor: action.bg,
                      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                      textAlign: 'center', gap: '0.5rem', textDecoration: 'none',
                      transition: 'all 0.2s',
                    }}
                    onMouseOver={e => e.currentTarget.style.backgroundColor = action.hoverBg}
                    onMouseOut={e => e.currentTarget.style.backgroundColor = action.bg}
                  >
                    <action.icon size={20} style={{ color: action.color, transition: 'transform 0.2s' }} />
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'rgba(255,255,255,0.9)' }}>{action.label}</span>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Balances */}
        <div>
          <div className="card" style={{ padding: '1.5rem', minHeight: '25rem' }}>
            <h3 style={{
              fontWeight: 600, color: 'rgba(255,255,255,0.9)', marginBottom: '1.5rem',
              display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9375rem',
            }}>
              <span style={{ width: '0.5rem', height: '0.5rem', borderRadius: '9999px', backgroundColor: '#6366f1', display: 'inline-block' }} />
              Portfolio Balances
            </h3>

            {!hasWallet ? (
              <div style={{
                height: '18rem', display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', textAlign: 'center', padding: '1.5rem',
                backgroundColor: 'rgba(37,37,64,0.3)', borderRadius: '0.75rem',
                border: '1px dashed rgba(255,255,255,0.05)',
              }}>
                <AlertCircle size={40} style={{ color: 'rgba(128,147,255,0.5)', marginBottom: '1rem' }} />
                <p style={{ fontSize: '1.125rem', fontWeight: 500, color: 'rgba(255,255,255,0.8)' }}>No Wallet Available</p>
                <p style={{ color: 'rgba(255,255,255,0.4)', maxWidth: '20rem', marginTop: '0.5rem', fontSize: '0.875rem' }}>
                  Create a SessionWallet to view balances and start trading securely.
                </p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <TokenBalance symbol="ETH" balance={ethBalance} isLoading={isLoadingBalances} />
                {isLoadingBalances
                  ? Array(3).fill(0).map((_, i) => <TokenBalance key={i} symbol="" isLoading={true} />)
                  : tokenBalances.length > 0
                    ? tokenBalances.map(token => (
                        <TokenBalance key={token.token} symbol={token.symbol} balance={token.balance} decimals={token.decimals} />
                      ))
                    : (
                        <div style={{ textAlign: 'center', paddingTop: '3rem', paddingBottom: '3rem', color: 'rgba(255,255,255,0.4)' }}>
                          No tokens found
                        </div>
                      )
                }
              </div>
            )}
          </div>
        </div>
      </div>

      <style>{`
        @media (min-width: 768px) {
          .dashboard-grid { grid-template-columns: 1fr 2fr !important; }
        }
      `}</style>
    </div>
  )
}
