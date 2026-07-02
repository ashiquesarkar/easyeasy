// src/pages/Swap.jsx
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAccount } from 'wagmi'
import { Settings } from 'lucide-react'
import SwapForm from '../components/SwapForm'
import { useSessionWallet } from '../hooks/useSessionWallet'

export default function Swap() {
  const { isConnected } = useAccount()
  const navigate = useNavigate()
  const { hasWallet } = useSessionWallet()

  useEffect(() => {
    if (!isConnected) navigate('/')
  }, [isConnected, navigate])

  if (!isConnected) return null

  return (
    <div className="page-container" style={{ paddingTop: '3rem', paddingBottom: '3rem', display: 'flex', justifyContent: 'center' }}>
      <div style={{ width: '100%', maxWidth: '28rem' }}>
        {!hasWallet ? (
          <div className="card" style={{ padding: '2rem', textAlign: 'center' }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '1rem' }}>No Session Wallet</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.875rem', marginBottom: '1.5rem' }}>
              You need a SessionWallet to execute swaps. Please go to the dashboard to create one.
            </p>
            <button onClick={() => navigate('/dashboard')} className="btn-primary" style={{ width: '100%' }}>
              Go to Dashboard
            </button>
          </div>
        ) : (
          <div className="card" style={{
            padding: '1rem',
            boxShadow: '0 0 30px rgba(99,102,241,0.2)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.5rem', padding: '0.5rem' }}>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff' }}>Swap</h2>
              <button style={{
                padding: '0.5rem', color: 'rgba(255,255,255,0.5)',
                background: 'none', border: 'none', cursor: 'pointer',
                borderRadius: '0.5rem', transition: 'all 0.2s',
              }}
              onMouseOver={e => { e.currentTarget.style.color = '#fff'; e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)' }}
              onMouseOut={e => { e.currentTarget.style.color = 'rgba(255,255,255,0.5)'; e.currentTarget.style.backgroundColor = 'transparent' }}
              >
                <Settings size={20} />
              </button>
            </div>
            <SwapForm />
          </div>
        )}
      </div>
    </div>
  )
}
