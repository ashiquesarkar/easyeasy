// src/components/Footer.jsx
import { ExternalLink } from 'lucide-react'

export default function Footer() {
  return (
    <footer style={{
      borderTop: '1px solid rgba(255,255,255,0.05)',
      marginTop: 'auto',
      paddingTop: '2rem',
      paddingBottom: '2rem',
    }}>
      <div className="page-container">
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'space-between', gap: '1rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{
              width: '1.5rem', height: '1.5rem', borderRadius: '0.375rem',
              background: 'linear-gradient(135deg, #6366f1, #9333ea)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span style={{ color: '#fff', fontWeight: 700, fontSize: '0.625rem' }}>S</span>
            </div>
            <span style={{ fontSize: '0.875rem', fontWeight: 600, color: '#fff' }}>
              Session<span className="text-gradient">DEX</span>
            </span>
            <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.875rem' }}>·</span>
            <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem' }}>Base Mainnet</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'rgba(255,255,255,0.3)', fontSize: '0.75rem' }}>
            <a
              href="https://basescan.org"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseOver={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
              onMouseOut={e => e.currentTarget.style.color = 'rgba(255,255,255,0.3)'}
            >
              Basescan <ExternalLink size={10} />
            </a>
            <a
              href="https://base.org"
              target="_blank"
              rel="noopener noreferrer"
              style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'inherit', textDecoration: 'none', transition: 'color 0.2s' }}
              onMouseOver={e => e.currentTarget.style.color = 'rgba(255,255,255,0.6)'}
              onMouseOut={e => e.currentTarget.style.color = 'rgba(255,255,255,0.3)'}
            >
              Base Docs <ExternalLink size={10} />
            </a>
            <span>© 2025 SessionDEX</span>
          </div>
        </div>
      </div>
    </footer>
  )
}
