// src/pages/Home.jsx
import { Link } from 'react-router-dom'
import { ConnectButton } from '@rainbow-me/rainbowkit'
import { useAccount } from 'wagmi'
import { Wallet, Shield, Zap, ArrowRight, Activity, Layers } from 'lucide-react'

const S = {
  section: { padding: '6rem 0' },
  sectionAlt: { padding: '6rem 0', backgroundColor: 'rgba(17,17,26,0.5)', borderTop: '1px solid rgba(255,255,255,0.05)' },
}

export default function Home() {
  const { isConnected } = useAccount()

  const features = [
    {
      icon: <Wallet size={24} style={{ color: '#8093ff' }} />,
      title: 'Smart Contract Wallet',
      description: 'Your funds are held in a secure, personal smart contract that only you control.',
    },
    {
      icon: <Zap size={24} style={{ color: '#8093ff' }} />,
      title: 'Gasless Swaps',
      description: 'Sign a message and let our backend operators execute trades on your behalf. Save on gas.',
    },
    {
      icon: <Shield size={24} style={{ color: '#8093ff' }} />,
      title: 'Non-Custodial',
      description: 'We never have access to your private keys. Withdraw your funds at any time directly on-chain.',
    },
  ]

  const stats = [
    { label: 'Total Volume', value: '$100M+' },
    { label: 'Active Users', value: '50K+' },
    { label: 'Network', value: 'Base' },
    { label: 'Uptime', value: '99.9%' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: 'calc(100vh - 4rem)' }}>

      {/* ── Hero ── */}
      <section style={{
        position: 'relative', paddingTop: '5rem', paddingBottom: '8rem',
        overflow: 'hidden', flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center',
      }}>
        {/* bg glow orb */}
        <div style={{
          position: 'absolute', top: 0, left: '50%', transform: 'translateX(-50%)',
          width: '800px', height: '800px', pointerEvents: 'none',
          background: 'radial-gradient(ellipse, rgba(99,102,241,0.18) 0%, transparent 70%)',
          borderRadius: '9999px', filter: 'blur(40px)',
        }} />

        <div className="page-container" style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
          {/* Live badge */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
            padding: '0.375rem 0.75rem', borderRadius: '9999px',
            backgroundColor: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.2)',
            color: '#8093ff', fontSize: '0.875rem', fontWeight: 500, marginBottom: '2rem',
          }}>
            <span style={{ width: '0.5rem', height: '0.5rem', borderRadius: '9999px', backgroundColor: '#6366f1', animation: 'pulse 2s infinite' }} />
            Live on Base Mainnet
          </div>

          <h1 style={{
            fontSize: 'clamp(2.5rem, 8vw, 4.5rem)', fontWeight: 800, lineHeight: 1.1,
            letterSpacing: '-0.02em', marginBottom: '1.5rem', color: '#fff',
          }}>
            The Future of <br />
            <span className="text-gradient">Decentralized Trading</span>
          </h1>

          <p style={{
            fontSize: '1.125rem', color: 'rgba(255,255,255,0.6)', maxWidth: '38rem',
            margin: '0 auto 2.5rem', lineHeight: 1.7,
          }}>
            Experience lightning-fast swaps, enhanced security, and true ownership with your personal
            SessionWallet on the Base network.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: '1rem' }}>
            {isConnected ? (
              <Link to="/dashboard" className="btn-primary" style={{ fontSize: '1rem', padding: '0.875rem 2rem' }}>
                Go to Dashboard <ArrowRight size={20} />
              </Link>
            ) : (
              <div style={{ transform: 'scale(1.05)', position: 'relative', zIndex: 20 }}>
                <ConnectButton />
              </div>
            )}
            <a href="#how-it-works" className="btn-secondary" style={{ fontSize: '1rem', padding: '0.875rem 2rem' }}>
              Learn More
            </a>
          </div>
        </div>
      </section>

      {/* ── Stats ── */}
      <section style={{ borderTop: '1px solid rgba(255,255,255,0.05)', borderBottom: '1px solid rgba(255,255,255,0.05)', backgroundColor: 'rgba(17,17,26,0.5)' }}>
        <div className="page-container" style={{ padding: '3rem 0' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '2rem' }}
               className="stats-grid">
            {stats.map(stat => (
              <div key={stat.label} style={{ textAlign: 'center' }}>
                <p style={{ fontSize: 'clamp(1.75rem, 5vw, 2.5rem)', fontWeight: 700, color: '#fff', marginBottom: '0.5rem' }}>
                  {stat.value}
                </p>
                <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.1em' }}>
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section style={S.section}>
        <div className="page-container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 className="section-title" style={{ marginBottom: '1rem', color: '#fff' }}>Why Choose SessionDEX?</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', maxWidth: '38rem', margin: '0 auto' }}>
              Built on Base, designed for performance. Our architecture combines the best of centralized speed with decentralized security.
            </p>
          </div>

          <div style={{ display: 'grid', gap: '2rem' }} className="features-grid">
            {features.map((feature, i) => (
              <div key={i} className="card-hover" style={{ padding: '2rem', cursor: 'default' }}>
                <div style={{
                  width: '3.5rem', height: '3.5rem', borderRadius: '1rem',
                  backgroundColor: 'rgba(99,102,241,0.1)',
                  border: '1px solid rgba(99,102,241,0.2)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '1.5rem', transition: 'all 0.3s',
                }}>
                  {feature.icon}
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '0.75rem' }}>{feature.title}</h3>
                <p style={{ color: 'rgba(255,255,255,0.6)', lineHeight: 1.6 }}>{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section id="how-it-works" style={S.sectionAlt}>
        <div className="page-container">
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 className="section-title" style={{ marginBottom: '1rem', color: '#fff' }}>How It Works</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', maxWidth: '38rem', margin: '0 auto' }}>
              Start trading in three simple steps. No complex setups required.
            </p>
          </div>

          <div style={{ display: 'grid', gap: '2rem' }} className="steps-grid">
            {[
              { step: '01', title: 'Connect Wallet',  desc: 'Connect your Web3 wallet to generate your unique SessionWallet.',         icon: <Wallet size={24} style={{ color: '#8093ff' }} /> },
              { step: '02', title: 'Fund Account',    desc: 'Deposit ETH or tokens into your secure smart contract wallet.',           icon: <Layers size={24} style={{ color: '#8093ff' }} /> },
              { step: '03', title: 'Start Trading',   desc: 'Execute instant swaps with optimal routing and minimal fees.',            icon: <Activity size={24} style={{ color: '#8093ff' }} /> },
            ].map((s, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', position: 'relative', zIndex: 10 }}>
                <div style={{
                  width: '6rem', height: '6rem', borderRadius: '9999px',
                  backgroundColor: '#1a1a2e', border: '1px solid rgba(255,255,255,0.1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '1.5rem', position: 'relative',
                  boxShadow: '0 0 20px rgba(99,102,241,0.15)',
                }}>
                  <div style={{
                    position: 'absolute', inset: '0.5rem', borderRadius: '9999px',
                    border: '1px solid rgba(99,102,241,0.3)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    backgroundColor: '#252540',
                  }}>
                    {s.icon}
                  </div>
                  <span style={{
                    position: 'absolute', top: '-0.75rem', right: '-0.75rem',
                    width: '2rem', height: '2rem', borderRadius: '9999px',
                    backgroundColor: '#6366f1', color: '#fff',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.75rem', fontWeight: 700,
                  }}>
                    {s.step}
                  </span>
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 700, color: '#fff', marginBottom: '0.75rem' }}>{s.title}</h3>
                <p style={{ color: 'rgba(255,255,255,0.6)' }}>{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ ...S.section, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(99,102,241,0.04)' }} />
        <div className="page-container" style={{ position: 'relative', zIndex: 10, textAlign: 'center' }}>
          <h2 style={{ fontSize: 'clamp(1.75rem, 4vw, 2.25rem)', fontWeight: 700, color: '#fff', marginBottom: '1.5rem' }}>
            Ready to start trading?
          </h2>
          <p style={{ color: 'rgba(255,255,255,0.6)', maxWidth: '30rem', margin: '0 auto 2.5rem' }}>
            Join thousands of users trading securely on Base with SessionDEX.
          </p>
          {isConnected ? (
            <Link to="/dashboard" className="btn-primary" style={{ fontSize: '1rem', padding: '0.875rem 2.5rem' }}>
              Launch App
            </Link>
          ) : (
            <div style={{ display: 'flex', justifyContent: 'center', transform: 'scale(1.1)' }}>
              <ConnectButton />
            </div>
          )}
        </div>
      </section>

      {/* Responsive grid styles */}
      <style>{`
        @media (min-width: 768px) {
          .stats-grid    { grid-template-columns: repeat(4, 1fr) !important; }
          .features-grid { grid-template-columns: repeat(3, 1fr) !important; }
          .steps-grid    { grid-template-columns: repeat(3, 1fr) !important; }
        }
      `}</style>
    </div>
  )
}
