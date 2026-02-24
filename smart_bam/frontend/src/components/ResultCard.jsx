export default function ResultCard({ title, icon, children, accent, delay = 0 }) {
    const accents = {
        blue: { bg: 'rgba(91, 141, 239, 0.06)', border: 'rgba(91, 141, 239, 0.15)', iconBg: 'rgba(91, 141, 239, 0.1)' },
        green: { bg: 'rgba(52, 211, 153, 0.06)', border: 'rgba(52, 211, 153, 0.15)', iconBg: 'rgba(52, 211, 153, 0.1)' },
        purple: { bg: 'rgba(167, 139, 250, 0.06)', border: 'rgba(167, 139, 250, 0.15)', iconBg: 'rgba(167, 139, 250, 0.1)' },
        yellow: { bg: 'rgba(251, 191, 36, 0.06)', border: 'rgba(251, 191, 36, 0.15)', iconBg: 'rgba(251, 191, 36, 0.1)' },
        red: { bg: 'rgba(248, 113, 113, 0.06)', border: 'rgba(248, 113, 113, 0.15)', iconBg: 'rgba(248, 113, 113, 0.1)' },
    }

    const a = accents[accent] || accents.blue

    return (
        <div
            className="glass-card animate-fade-in"
            style={{
                background: a.bg,
                borderColor: a.border,
                animationDelay: `${delay * 0.1}s`,
            }}
        >
            <div className="flex items-center gap-3 mb-5 pb-4" style={{ borderBottom: `1px solid ${a.border}` }}>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center text-lg"
                    style={{ background: a.iconBg }}>
                    {icon}
                </div>
                <h3 className="text-sm font-bold text-[var(--text-primary)] tracking-wide uppercase">
                    {title}
                </h3>
            </div>
            <div className="space-y-2">
                {children}
            </div>
        </div>
    )
}


export function MetricRow({ label, value, unit, highlight }) {
    const colors = {
        good: 'var(--accent-green)',
        bad: 'var(--accent-red)',
        warn: 'var(--accent-yellow)',
    }

    return (
        <div className="flex items-center justify-between py-2">
            <span className="text-[13px] text-[var(--text-muted)] font-medium">{label}</span>
            <span
                className="text-[13px] font-bold tabular-nums"
                style={{ color: colors[highlight] || 'var(--text-primary)' }}
            >
                {value}
                {unit && <span className="text-[11px] font-medium ml-1" style={{ color: 'var(--text-muted)' }}>{unit}</span>}
            </span>
        </div>
    )
}
