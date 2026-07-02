// src/App.jsx
import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Home from './pages/Home'
import Dashboard from './pages/Dashboard'
import Swap from './pages/Swap'
import Deposit from './pages/Deposit'
import Wrap from './pages/Wrap'
import Withdraw from './pages/Withdraw'

function App() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Navbar />
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', zIndex: 0 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/swap" element={<Swap />} />
          <Route path="/deposit" element={<Deposit />} />
          <Route path="/wrap" element={<Wrap />} />
          <Route path="/withdraw" element={<Withdraw />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
