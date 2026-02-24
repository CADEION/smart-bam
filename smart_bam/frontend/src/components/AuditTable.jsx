const decisionConfig = {
    AUTHENTIC: { bg: 'rgba(52, 211, 153, 0.08)', color: '#34d399', border: 'rgba(52, 211, 153, 0.25)' },
    SUSPICIOUS: { bg: 'rgba(251, 191, 36, 0.08)', color: '#fbbf24', border: 'rgba(251, 191, 36, 0.25)' },
    TAMPERED: { bg: 'rgba(248, 113, 113, 0.08)', color: '#f87171', border: 'rgba(248, 113, 113, 0.25)' },
    DEEPFAKE: { bg: 'rgba(239, 68, 68, 0.08)', color: '#ef4444', border: 'rgba(239, 68, 68, 0.25)' },
}

export default function AuditTable({ logs }) {
    if (!logs || logs.length === 0) {
        return (
            <div className="glass-card text-center py-16 animate-fade-in">
                <div className="w-16 h-16 mx-auto rounded-2xl mb-4 flex items-center justify-center"
                    style={{ background: 'rgba(91, 141, 239, 0.08)', border: '1px solid rgba(91, 141, 239, 0.12)' }}>
                    <span className="text-2xl">📋</span>
                </div>
                <p className="text-[var(--text-secondary)] font-semibold">No audit logs yet</p>
                <p className="text-xs text-[var(--text-muted)] mt-1.5">
                    Sign and verify an image to generate the first entry
                </p>
            </div>
        )
    }

    return (
        <div className="rounded-2xl overflow-hidden animate-fade-in"
            style={{
                background: 'var(--bg-card)',
                backdropFilter: 'blur(20px)',
                border: '1px solid var(--border-subtle)',
                boxShadow: 'var(--shadow-md)',
            }}>
            {/* Header */}
            <div className="px-7 py-5 flex items-center justify-between"
                style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                        style={{ background: 'rgba(91, 141, 239, 0.1)', border: '1px solid rgba(91, 141, 239, 0.15)' }}>
                        📜
                    </div>
                    <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wide">
                        Audit Trail
                    </h3>
                </div>
                <span className="badge badge-blue">
                    {logs.length} {logs.length === 1 ? 'entry' : 'entries'}
                </span>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead>
                        <tr style={{ background: 'rgba(15, 23, 42, 0.4)' }}>
                            {['Asset ID', 'Timestamp', 'Decision', 'Deepfake', 'Anomaly', 'Confidence'].map((h) => (
                                <th key={h} className="text-left px-7 py-3.5 text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-[0.15em]"
                                    style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                                    {h}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map((log, idx) => {
                            const dc = decisionConfig[log.decision] || decisionConfig.AUTHENTIC
                            return (
                                <tr
                                    key={log.id || idx}
                                    className="transition-colors duration-200 hover:bg-white/[0.02]"
                                    style={{ borderBottom: '1px solid rgba(56, 76, 120, 0.1)' }}
                                >
                                    <td className="px-7 py-4">
                                        <span className="font-mono text-xs font-bold text-[var(--accent-cyan)] tracking-wider">
                                            {log.asset_id}
                                        </span>
                                    </td>
                                    <td className="px-7 py-4 text-xs text-[var(--text-muted)]">
                                        {new Date(log.timestamp).toLocaleString()}
                                    </td>
                                    <td className="px-7 py-4">
                                        <span
                                            className="inline-flex items-center px-3 py-1 rounded-lg text-[11px] font-bold tracking-wider"
                                            style={{ background: dc.bg, color: dc.color, border: `1px solid ${dc.border}` }}
                                        >
                                            {log.decision}
                                        </span>
                                    </td>
                                    <td className="px-7 py-4 text-xs font-mono font-medium text-[var(--text-secondary)]">
                                        {(log.deepfake_score * 100).toFixed(1)}%
                                    </td>
                                    <td className="px-7 py-4 text-xs font-mono font-medium text-[var(--text-secondary)]">
                                        {log.anomaly_score?.toFixed(4)}
                                    </td>
                                    <td className="px-7 py-4">
                                        <span className="text-xs font-bold tabular-nums text-[var(--text-primary)]">
                                            {(log.confidence * 100).toFixed(1)}%
                                        </span>
                                    </td>
                                </tr>
                            )
                        })}
                    </tbody>
                </table>
            </div>
        </div>
    )
}
