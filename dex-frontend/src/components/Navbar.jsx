// src/components/Navbar.jsx
import { Link, useLocation } from 'react-router-dom'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount } from 'wagmi'
import { LayoutDashboard, ArrowLeftRight, Zap, Download, Upload, Menu, X } from 'lucide-react'
import { useState } from 'react'

const NAV_LINKS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/swap',      label: 'Swap',      icon: ArrowLeftRight },
  { to: '/wrap',      label: 'Wrap',      icon: Zap },
  { to: '/deposit',   label: 'Deposit',   icon: Download },
  { to: '/withdraw',  label: 'Withdraw',  icon: Upload },
]

export default function Navbar() {
  const { pathname } = useLocation()
  const { isConnected } = useAccount()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header style={{
      position: 'sticky',
      top: 0,
      zIndex: 50,
      width: '100%',
      borderBottom: '1px solid rgba(255,255,255,0.05)',
      backgroundColor: 'rgba(10,10,15,0.85)',
      backdropFilter: 'blur(20px)',
      WebkitBackdropFilter: 'blur(20px)',
    }}>
      <div className="page-container">
        <div style={{ display: 'flex', height: '4rem', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', textDecoration: 'none' }}>
            <div style={{
              width: '2rem', height: '2rem', borderRadius: '0.5rem',
              background: 'linear-gradient(135deg, #6366f1, #9333ea)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 0 15px rgba(99,102,241,0.4)',
            }}>
              <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.875rem' }}>S</span>
            </div>
            <span style={{ fontWeight: 700, color: '#fff', fontSize: '1rem' }}>
              Session<span className="text-gradient">DEX</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          {isConnected && (
            <nav style={{ display: 'none', alignItems: 'center', gap: '0.25rem' }}
                 className="md-nav">
              {NAV_LINKS.map(({ to, label, icon: Icon }) => {
                const active = pathname === to
                return (
                  <Link
                    key={to}
                    to={to}
                    style={{
                      display: 'flex', alignItems: 'center', gap: '0.375rem',
                      padding: '0.5rem 0.75rem', borderRadius: '0.5rem',
                      fontSize: '0.875rem', fontWeight: 500,
                      textDecoration: 'none', transition: 'all 0.2s ease',
                      ...(active
                        ? { backgroundColor: 'rgba(99,102,241,0.15)', color: '#8093ff', border: '1px solid rgba(99,102,241,0.2)' }
                        : { color: 'rgba(255,255,255,0.6)', backgroundColor: 'transparent', border: '1px solid transparent' }
                      ),
                    }}
                    onMouseOver={e => { if (!active) { e.currentTarget.style.color = '#fff'; e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)' } }}
                    onMouseOut={e => { if (!active) { e.currentTarget.style.color = 'rgba(255,255,255,0.6)'; e.currentTarget.style.backgroundColor = 'transparent' } }}
                  >
                    <Icon size={14} />
                    {label}
                  </Link>
                )
              })}
            </nav>
          )}

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <ConnectButton accountStatus="avatar" chainStatus="icon" showBalance={false} />
            {isConnected && (
              <button
                id="nav-mobile-toggle"
                className="btn-ghost"
                style={{ padding: '0.5rem' }}
                onClick={() => setMobileOpen(v => !v)}
                aria-label="Toggle menu"
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            )}
          </div>
        </div>

        {/* Mobile Nav */}
        {mobileOpen && isConnected && (
          <nav style={{
            borderTop: '1px solid rgba(255,255,255,0.05)',
            paddingTop: '0.75rem', paddingBottom: '0.75rem',
            display: 'flex', flexDirection: 'column', gap: '0.25rem',
          }}>
            {NAV_LINKS.map(({ to, label, icon: Icon }) => {
              const active = pathname === to
              return (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setMobileOpen(false)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '0.5rem',
                    padding: '0.75rem 1rem', borderRadius: '0.75rem',
                    fontSize: '0.875rem', fontWeight: 500, textDecoration: 'none',
                    transition: 'all 0.2s ease',
                    ...(active
                      ? { backgroundColor: 'rgba(99,102,241,0.15)', color: '#8093ff' }
                      : { color: 'rgba(255,255,255,0.6)', backgroundColor: 'transparent' }
                    ),
                  }}
                >
                  <Icon size={16} />
                  {label}
                </Link>
              )
            })}
          </nav>
        )}
      </div>

      {/* Responsive nav - CSS-only approach */}
      <style>{`
        @media (min-width: 768px) {
          .md-nav { display: flex !important; }
          #nav-mobile-toggle { display: none !important; }
        }
      `}</style>
    </header>
  )
}
