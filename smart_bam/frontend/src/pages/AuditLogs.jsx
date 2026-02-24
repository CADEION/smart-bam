import { useState, useEffect } from 'react'
import axios from 'axios'

const decisionColor = {
    AUTHENTIC: { bg: 'rgba(16,185,129,0.08)', color: 'var(--color-success)', border: 'rgba(16,185,129,0.25)' },
    'LIKELY AUTHENTIC': { bg: 'rgba(16,185,129,0.08)', color: 'var(--color-success)', border: 'rgba(16,185,129,0.25)' },
    SUSPICIOUS: { bg: 'rgba(245,158,11,0.08)', color: 'var(--color-warning)', border: 'rgba(245,158,11,0.25)' },
    TAMPERED: { bg: 'rgba(239,68,68,0.08)', color: 'var(--color-danger)', border: 'rgba(239,68,68,0.25)' },
    DEEPFAKE: { bg: 'rgba(239,68,68,0.08)', color: 'var(--color-danger)', border: 'rgba(239,68,68,0.25)' },
}

export default function AuditLogs() {
    const [logs, setLogs] = useState([])
    const [loading, setLoading] = useState(true)
    const [search, setSearch] = useState('')
    const [sortAsc, setSortAsc] = useState(false)
    const [filterDecision, setFilterDecision] = useState('ALL')

    useEffect(() => { fetchLogs() }, [])

    const fetchLogs = async () => {
        try {
            const res = await axios.get('/api/logs?limit=200')
            setLogs(res.data.logs || [])
        } catch (e) { console.error(e) }
        finally { setLoading(false) }
    }

    // Filter + search
    let filtered = logs
    if (filterDecision !== 'ALL') filtered = filtered.filter(l => l.decision === filterDecision)
    if (search.trim()) filtered = filtered.filter(l =>
        l.asset_id?.toLowerCase().includes(search.toLowerCase()) ||
        l.decision?.toLowerCase().includes(search.toLowerCase())
    )
    // Sort by date
    filtered = [...filtered].sort((a, b) => {
        const da = new Date(a.timestamp), db = new Date(b.timestamp)
        return sortAsc ? da - db : db - da
    })

    const decisions = ['ALL', ...new Set(logs.map(l => l.decision))]

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap-section)' }}>
            <div className="flex items-end justify-between">
                <div>
                    <h2 className="page-title">Audit Logs</h2>
                    <p className="page-subtitle">Complete history of all signing, verification, and analysis events.</p>
                </div>
                <button onClick={() => { setLoading(true); fetchLogs() }} className="btn btn-secondary text-xs">↻ Refresh</button>
            </div>

            {/* Search + Filter */}
            <div className="flex flex-wrap items-center" style={{ gap: '12px' }}>
                <div className="flex-1" style={{ minWidth: '200px' }}>
                    <input
                        type="text" value={search} onChange={e => setSearch(e.target.value)}
                        placeholder="Search by Asset ID or Decision…"
                        className="input text-sm" />
                </div>
                <div className="flex items-center" style={{ gap: '6px' }}>
                    {decisions.map(d => (
                        <button key={d} onClick={() => setFilterDecision(d)}
                            className="text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg transition-all"
                            style={{
                                background: filterDecision === d ? 'rgba(59,130,246,0.1)' : 'var(--bg-card)',
                                color: filterDecision === d ? 'var(--color-primary)' : 'var(--text-muted)',
                                border: `1px solid ${filterDecision === d ? 'rgba(59,130,246,0.3)' : 'var(--border-subtle)'}`,
                            }}>{d}</button>
                    ))}
                </div>
                <button onClick={() => setSortAsc(!sortAsc)} className="btn btn-secondary text-xs">
                    {sortAsc ? '↑ Oldest' : '↓ Newest'}
                </button>
            </div>

            {/* Table */}
            {loading ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {[1, 2, 3, 4, 5].map(i => <div key={i} className="skeleton" style={{ height: '48px' }} />)}
                </div>
            ) : filtered.length === 0 ? (
                <div className="card text-center" style={{ padding: '48px 16px' }}>
                    <p className="text-2xl mb-2">📋</p>
                    <p className="font-semibold text-[var(--text-secondary)]">No matching logs</p>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                        {search || filterDecision !== 'ALL' ? 'Try adjusting your search or filters' : 'Sign and verify images to generate audit entries'}
                    </p>
                </div>
            ) : (
                <div className="card animate-fade" style={{ padding: 0, overflow: 'hidden' }}>
                    <div className="px-5 py-3 flex items-center justify-between" style={{ borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-secondary)' }}>
                        <span className="text-xs font-bold uppercase tracking-wide text-[var(--text-muted)]">
                            {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'}
                        </span>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table className="w-full" style={{ minWidth: '700px' }}>
                            <thead>
                                <tr style={{ background: 'var(--bg-secondary)' }}>
                                    {['Asset ID', 'Timestamp', 'Decision', 'Deepfake', 'Anomaly', 'Confidence', 'Status'].map(h => (
                                        <th key={h} className="text-left px-5 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--text-muted)]"
                                            style={{ borderBottom: '1px solid var(--border-subtle)' }}>{h}</th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {filtered.map((log, idx) => {
                                    const dc = decisionColor[log.decision] || decisionColor.AUTHENTIC
                                    return (
                                        <tr key={idx} className="hover:bg-white/[0.02] transition-colors" style={{ borderBottom: '1px solid rgba(75,85,99,0.1)' }}>
                                            <td className="px-5 py-3 font-mono text-xs font-bold" style={{ color: 'var(--color-info)' }}>{log.asset_id}</td>
                                            <td className="px-5 py-3 text-xs text-[var(--text-muted)]">{new Date(log.timestamp).toLocaleString()}</td>
                                            <td className="px-5 py-3">
                                                <span className="badge" style={{ background: dc.bg, color: dc.color, border: `1px solid ${dc.border}` }}>{log.decision}</span>
                                            </td>
                                            <td className="px-5 py-3 text-xs font-mono text-[var(--text-secondary)]">{(log.deepfake_score * 100).toFixed(1)}%</td>
                                            <td className="px-5 py-3 text-xs font-mono text-[var(--text-secondary)]">{log.anomaly_score?.toFixed(4)}</td>
                                            <td className="px-5 py-3 text-xs font-bold tabular-nums text-[var(--text-primary)]">{(log.confidence * 100).toFixed(1)}%</td>
                                            <td className="px-5 py-3 text-xs text-[var(--text-muted)]">{log.watermark_status || '—'}</td>
                                        </tr>
                                    )
                                })}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    )
}
