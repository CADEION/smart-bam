import { BrowserRouter as Router, Routes, Route, NavLink, useLocation } from 'react-router-dom'
import Dashboard from './pages/Dashboard'
import SignImage from './pages/SignImage'
import VerifyImage from './pages/VerifyImage'
import Analyze from './pages/Analyze'
import AuditLogs from './pages/AuditLogs'
import './App.css'

/* ── Flow Indicator Bar ── */
function FlowBar() {
  const location = useLocation()
  const steps = [
    { to: '/sign', label: 'Upload & Sign', icon: '✍️' },
    { to: '/verify', label: 'Verify', icon: '🔍' },
    { to: '/analyze', label: 'Analyze', icon: '🧠' },
    { to: '/logs', label: 'Results', icon: '📋' },
  ]
  const activeIdx = steps.findIndex(s => s.to === location.pathname)

  return (
    <div className="flex items-center justify-center gap-0 py-3 mb-6 animate-fade">
      {steps.map((step, idx) => {
        const active = idx === activeIdx
        return (
          <div key={step.to} className="flex items-center">
            <NavLink to={step.to} className="flex flex-col items-center group no-underline">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all duration-300"
                style={{
                  background: active ? 'rgba(59,130,246,0.12)' : 'transparent',
                  color: active ? 'var(--color-primary)' : 'var(--text-muted)',
                }}>
                <span className="text-sm">{step.icon}</span>
                <span className="text-[11px] font-bold uppercase tracking-wide group-hover:text-[var(--text-secondary)]">
                  {step.label}
                </span>
              </div>
            </NavLink>
            {idx < steps.length - 1 && (
              <svg width="20" height="10" viewBox="0 0 20 10" className="mx-1 mb-0" style={{ opacity: 0.2 }}>
                <path d="M2 5 L16 5 M13 2 L16 5 L13 8" stroke="var(--text-muted)" strokeWidth="1.5" fill="none" strokeLinecap="round" />
              </svg>
            )}
          </div>
        )
      })}
    </div>
  )
}

/* ── Main App ── */
function App() {
  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        {/* ─── Navbar: 64px, glass, fixed ─── */}
        <nav className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center border-b"
          style={{
            background: 'rgba(11,18,32,0.85)',
            backdropFilter: 'blur(16px) saturate(1.4)',
            WebkitBackdropFilter: 'blur(16px) saturate(1.4)',
            borderColor: 'var(--border-subtle)',
          }}>
          <div className="w-full max-w-7xl mx-auto px-6 flex items-center justify-between">
            {/* LEFT: Logo */}
            <NavLink to="/" className="flex items-center gap-3 no-underline">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base"
                style={{ background: 'var(--color-primary)', boxShadow: '0 4px 12px rgba(59,130,246,0.3)' }}>
                🛡️
              </div>
              <div>
                <span className="text-base font-extrabold text-[var(--text-primary)] tracking-tight block leading-tight">
                  Smart BAM
                </span>
                <span className="text-[9px] text-[var(--text-muted)] tracking-[0.15em] uppercase font-medium">
                  Brand Asset Authenticity Monitor
                </span>
              </div>
            </NavLink>

            {/* CENTER: Navigation (5 items) */}
            <div className="flex items-center gap-1">
              {[
                { to: '/', label: 'Dashboard', icon: '📊', end: true },
                { to: '/sign', label: 'Sign Image', icon: '✍️' },
                { to: '/verify', label: 'Verify Image', icon: '🔍' },
                { to: '/analyze', label: 'Analyze', icon: '🧠' },
                { to: '/logs', label: 'Audit Logs', icon: '📋' },
              ].map(item => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-[13px] font-semibold transition-all duration-250 ${isActive
                      ? 'bg-[var(--color-primary)]/12 text-[var(--color-primary)]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)] hover:bg-white/[0.03]'
                    }`
                  }>
                  <span className="text-sm">{item.icon}</span>
                  {item.label}
                </NavLink>
              ))}
            </div>

            {/* RIGHT: Status */}
            <div className="flex items-center gap-2.5 text-xs">
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
                style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
                <div className="w-2 h-2 rounded-full bg-[var(--color-success)]"
                  style={{ boxShadow: '0 0 6px rgba(16,185,129,0.5)' }} />
                <span className="text-[var(--color-success)] font-semibold">Models Active</span>
              </div>
              <div className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-colors hover:bg-white/[0.05]"
                style={{ border: '1px solid var(--border-subtle)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="1.5" strokeLinecap="round">
                  <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83 0 2 2 0 010-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
                </svg>
              </div>
            </div>
          </div>
        </nav>

        {/* ─── Content: 3-zone layout ─── */}
        <main className="flex-1 pt-16">
          <div className="max-w-7xl mx-auto px-6 py-6">
            <FlowBar />
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/sign" element={<SignImage />} />
              <Route path="/verify" element={<VerifyImage />} />
              <Route path="/analyze" element={<Analyze />} />
              <Route path="/logs" element={<AuditLogs />} />
            </Routes>
          </div>
        </main>
      </div>
    </Router>
  )
}

export default App
