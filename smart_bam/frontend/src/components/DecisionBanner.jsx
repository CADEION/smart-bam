export default function DecisionBanner({ decision, confidence }) {
    const config = {
        AUTHENTIC: {
            gradient: 'linear-gradient(135deg, rgba(52, 211, 153, 0.12) 0%, rgba(34, 211, 238, 0.08) 100%)',
            border: 'rgba(52, 211, 153, 0.3)',
            color: '#34d399',
            icon: '✅',
            label: 'AUTHENTIC',
            subtitle: 'Asset integrity verified. All security checks passed successfully.',
            barGradient: 'linear-gradient(90deg, #34d399, #22d3ee)',
        },
        SUSPICIOUS: {
            gradient: 'linear-gradient(135deg, rgba(251, 191, 36, 0.12) 0%, rgba(251, 146, 60, 0.08) 100%)',
            border: 'rgba(251, 191, 36, 0.3)',
            color: '#fbbf24',
            icon: '⚠️',
            label: 'SUSPICIOUS',
            subtitle: 'Anomalies detected in the asset. Further review is recommended.',
            barGradient: 'linear-gradient(90deg, #fbbf24, #fb923c)',
        },
        TAMPERED: {
            gradient: 'linear-gradient(135deg, rgba(248, 113, 113, 0.12) 0%, rgba(251, 113, 133, 0.08) 100%)',
            border: 'rgba(248, 113, 113, 0.3)',
            color: '#f87171',
            icon: '🚫',
            label: 'TAMPERED',
            subtitle: 'Signature integrity check failed. The asset has been modified after signing.',
            barGradient: 'linear-gradient(90deg, #f87171, #fb7185)',
        },
        DEEPFAKE: {
            gradient: 'linear-gradient(135deg, rgba(248, 113, 113, 0.15) 0%, rgba(239, 68, 68, 0.1) 100%)',
            border: 'rgba(239, 68, 68, 0.4)',
            color: '#ef4444',
            icon: '🔴',
            label: 'DEEPFAKE DETECTED',
            subtitle: 'High probability of AI-generated or synthetically manipulated content.',
            barGradient: 'linear-gradient(90deg, #ef4444, #dc2626)',
        },
    }

    const c = config[decision] || config.AUTHENTIC

    return (
        <div
            className="relative overflow-hidden rounded-2xl p-7 animate-slide-up"
            style={{
                background: c.gradient,
                border: `1px solid ${c.border}`,
                boxShadow: `0 8px 40px ${c.border}`,
            }}
        >
            <div className="flex items-center justify-between relative z-10">
                <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl"
                        style={{ background: `${c.color}15`, border: `1px solid ${c.color}30` }}>
                        {c.icon}
                    </div>
                    <div>
                        <div className="flex items-center gap-3 mb-1">
                            <h2 className="text-2xl font-extrabold tracking-tight" style={{ color: c.color }}>
                                {c.label}
                            </h2>
                        </div>
                        <p className="text-sm text-[var(--text-secondary)] max-w-lg leading-relaxed">
                            {c.subtitle}
                        </p>
                    </div>
                </div>
                <div className="text-right pl-4">
                    <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-[0.2em] font-semibold mb-1.5">
                        Confidence
                    </p>
                    <p className="text-4xl font-black tabular-nums" style={{ color: c.color }}>
                        {(confidence * 100).toFixed(1)}
                        <span className="text-lg font-bold ml-0.5">%</span>
                    </p>
                </div>
            </div>

            {/* Bottom progress bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1">
                <div className="absolute inset-0 opacity-20" style={{ background: c.barGradient }} />
                <div
                    className="h-full"
                    style={{
                        width: `${confidence * 100}%`,
                        background: c.barGradient,
                        transition: 'width 1.5s cubic-bezier(0.16, 1, 0.3, 1)',
                    }}
                />
            </div>
        </div>
    )
}
