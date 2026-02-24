import { useState, useEffect } from 'react'
import { NavLink } from 'react-router-dom'
import axios from 'axios'

const decisionColor = {
    AUTHENTIC: { bg: 'rgba(16,185,129,0.08)', color: 'var(--color-success)', border: 'rgba(16,185,129,0.25)' },
    SUSPICIOUS: { bg: 'rgba(245,158,11,0.08)', color: 'var(--color-warning)', border: 'rgba(245,158,11,0.25)' },
    TAMPERED: { bg: 'rgba(239,68,68,0.08)', color: 'var(--color-danger)', border: 'rgba(239,68,68,0.25)' },
    DEEPFAKE: { bg: 'rgba(239,68,68,0.08)', color: 'var(--color-danger)', border: 'rgba(239,68,68,0.25)' },
    'LIKELY AUTHENTIC': { bg: 'rgba(16,185,129,0.08)', color: 'var(--color-success)', border: 'rgba(16,185,129,0.25)' },
}

export default function Dashboard() {
    const [logs, setLogs] = useState([])
    const [loading, setLoading] = useState(true)
    const [stats, setStats] = useState({ total: 0, authentic: 0, suspicious: 0, threats: 0 })

    useEffect(() => { fetchLogs() }, [])

    const fetchLogs = async () => {
        try {
            const res = await axios.get('/api/logs')
            const data = res.data.logs || []
            setLogs(data)
            setStats({
                total: data.length,
                authentic: data.filter(l => l.decision === 'AUTHENTIC' || l.decision === 'LIKELY AUTHENTIC').length,
                suspicious: data.filter(l => l.decision === 'SUSPICIOUS').length,
                threats: data.filter(l => l.decision === 'DEEPFAKE' || l.decision === 'TAMPERED').length,
            })
        } catch (e) { console.error(e) }
        finally { setLoading(false) }
    }

    const statCards = [
        {
            label: 'Total Scans', value: stats.total, color: 'var(--color-primary)', bg: 'rgba(59,130,246,0.06)', border: 'rgba(59,130,246,0.15)',
            icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="1.5"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
        },
        {
            label: 'Authentic', value: stats.authentic, color: 'var(--color-success)', bg: 'rgba(16,185,129,0.06)', border: 'rgba(16,185,129,0.15)',
            icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
        },
        {
            label: 'Suspicious', value: stats.suspicious, color: 'var(--color-warning)', bg: 'rgba(245,158,11,0.06)', border: 'rgba(245,158,11,0.15)',
            icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-warning)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
        },
        {
            label: 'Threats', value: stats.threats, color: 'var(--color-danger)', bg: 'rgba(239,68,68,0.06)', border: 'rgba(239,68,68,0.15)',
            icon: <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--color-danger)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><line x1="4.93" y1="4.93" x2="19.07" y2="19.07" /></svg>
        },
    ]

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap-section)' }}>
            {/* Top: Summary + Heading */}
            <div className="flex items-end justify-between">
                <div>
                    <h2 className="page-title">Dashboard</h2>
                    <p className="page-subtitle">Real-time brand asset monitoring and audit overview</p>
                </div>
                <button onClick={() => { setLoading(true); fetchLogs() }} className="btn btn-secondary text-xs">
                    ↻ Refresh
                </button>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4" style={{ gap: 'var(--gap-card)' }}>
                {statCards.map((c, i) => (
                    <div key={i} className="card animate-fade" style={{ background: c.bg, borderColor: c.border, animationDelay: `${i * 0.06}s` }}>
                        <div className="flex items-start justify-between">
                            <div>
                                <p className="text-[10px] uppercase tracking-[0.15em] font-bold mb-2"
                                    style={{ color: 'var(--text-muted)' }}>{c.label}</p>
                                <p className="text-4xl font-black tabular-nums" style={{ color: c.color }}>
                                    {loading ? '—' : c.value}
                                </p>
                            </div>
                            <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                                style={{ background: `${c.color}10`, border: `1px solid ${c.color}20` }}>
                                {c.icon}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Middle: Quick Actions */}
            <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: 'var(--gap-card)' }}>
                <NavLink to="/sign" className="card no-underline group" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
                        style={{ background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)' }}>✍️</div>
                    <div>
                        <p className="font-bold text-[var(--text-primary)] group-hover:text-[var(--color-primary)] transition-colors">Sign an Image</p>
                        <p className="text-xs text-[var(--text-muted)]">Embed invisible watermark and download protected asset</p>
                    </div>
                </NavLink>
                <NavLink to="/verify" className="card no-underline group" style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-xl"
                        style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>🔍</div>
                    <div>
                        <p className="font-bold text-[var(--text-primary)] group-hover:text-[var(--color-success)] transition-colors">Verify an Image</p>
                        <p className="text-xs text-[var(--text-muted)]">Check authenticity against stored signature</p>
                    </div>
                </NavLink>
            </div>

            {/* Bottom: Recent Audit Logs */}
            {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {[1, 2, 3].map(i => <div key={i} className="skeleton" style={{ height: '48px' }} />)}
                </div>
            ) : logs.length === 0 ? (
                <div className="card text-center" style={{ padding: '48px 16px' }}>
                    <p className="text-2xl mb-2">📋</p>
                    <p className="font-semibold text-[var(--text-secondary)]">No scans yet</p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">Sign and verify an image to generate the first entry</p>
                </div>
            ) : (
                <div className="card animate-fade" style={{ padding: 0, overflow: 'hidden' }}>
                    <div className="flex items-center justify-between" style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)' }}>
                        <h3 className="text-sm font-bold uppercase tracking-wide text-[var(--text-primary)]">Recent Activity</h3>
                        <NavLink to="/logs" className="text-xs font-semibold text-[var(--color-primary)] no-underline hover:underline">
                            View all →
                        </NavLink>
                    </div>
                    <table className="w-full">
                        <thead>
                            <tr style={{ background: 'var(--bg-secondary)' }}>
                                {['Asset ID', 'Timestamp', 'Decision', 'Confidence'].map(h => (
                                    <th key={h} className="text-left px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]">{h}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {logs.slice(0, 5).map((log, idx) => {
                                const dc = decisionColor[log.decision] || decisionColor.AUTHENTIC
                                return (
                                    <tr key={idx} className="hover:bg-white/[0.02] transition-colors" style={{ borderBottom: '1px solid rgba(75,85,99,0.15)' }}>
                                        <td className="px-5 py-3 font-mono text-xs font-bold" style={{ color: 'var(--color-info)' }}>{log.asset_id}</td>
                                        <td className="px-5 py-3 text-xs text-[var(--text-muted)]">{new Date(log.timestamp).toLocaleString()}</td>
                                        <td className="px-5 py-3">
                                            <span className="badge" style={{ background: dc.bg, color: dc.color, border: `1px solid ${dc.border}` }}>{log.decision}</span>
                                        </td>
                                        <td className="px-5 py-3 text-xs font-bold tabular-nums text-[var(--text-primary)]">{(log.confidence * 100).toFixed(1)}%</td>
                                    </tr>
                                )
                            })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    )
}
