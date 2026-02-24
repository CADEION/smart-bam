export default function ConfidenceMeter({ value, label = 'Authenticity Confidence' }) {
    const percentage = Math.round(value * 100)
    const radius = 42
    const circumference = 2 * Math.PI * radius
    const offset = circumference - (value * circumference)

    const getColor = () => {
        if (percentage >= 80) return { main: '#34d399', glow: 'rgba(52, 211, 153, 0.3)' }
        if (percentage >= 50) return { main: '#fbbf24', glow: 'rgba(251, 191, 36, 0.3)' }
        return { main: '#f87171', glow: 'rgba(248, 113, 113, 0.3)' }
    }

    const { main, glow } = getColor()

    return (
        <div className="glass-card flex flex-col items-center py-8 animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <div className="relative w-32 h-32 mb-5">
                {/* Glow ring */}
                <div className="absolute inset-0 rounded-full"
                    style={{ boxShadow: `0 0 30px ${glow}`, transition: 'box-shadow 1s ease' }} />

                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    {/* Track */}
                    <circle cx="50" cy="50" r={radius} fill="none"
                        stroke="rgba(91, 141, 239, 0.08)" strokeWidth="6" />
                    {/* Dotted background ring */}
                    <circle cx="50" cy="50" r={radius} fill="none"
                        stroke="rgba(91, 141, 239, 0.04)" strokeWidth="6"
                        strokeDasharray="2 6" />
                    {/* Progress */}
                    <circle cx="50" cy="50" r={radius} fill="none"
                        stroke={main} strokeWidth="6" strokeLinecap="round"
                        strokeDasharray={circumference} strokeDashoffset={offset}
                        style={{
                            transition: 'stroke-dashoffset 1.8s cubic-bezier(0.16, 1, 0.3, 1)',
                            filter: `drop-shadow(0 0 8px ${glow})`,
                        }}
                    />
                </svg>

                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-black tabular-nums" style={{ color: main }}>
                        {percentage}
                    </span>
                    <span className="text-[10px] font-bold tracking-widest" style={{ color: main, opacity: 0.7 }}>
                        %
                    </span>
                </div>
            </div>

            <p className="text-[11px] text-[var(--text-muted)] font-semibold uppercase tracking-[0.15em]">
                {label}
            </p>
        </div>
    )
}
