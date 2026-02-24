export default function ImageComparison({ original, watermarked, uploaded, heatmap }) {
    const images = [
        { src: original, label: 'Original', icon: '🖼️', accent: 'var(--accent-blue)' },
        { src: watermarked, label: 'Signed', icon: '✍️', accent: 'var(--accent-purple)' },
        { src: uploaded, label: 'Uploaded', icon: '📤', accent: 'var(--accent-cyan)' },
        { src: heatmap, label: 'Difference Map', icon: '🔥', accent: 'var(--accent-orange)' },
    ].filter((img) => img.src)

    if (images.length === 0) return null

    return (
        <div className="animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                    style={{ background: 'rgba(91, 141, 239, 0.1)', border: '1px solid rgba(91, 141, 239, 0.15)' }}>
                    📸
                </div>
                <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wide">
                    Visual Comparison
                </h3>
            </div>
            <div className={`grid gap-4 ${images.length <= 2 ? 'grid-cols-2' : 'grid-cols-2 lg:grid-cols-4'}`}>
                {images.map((img, idx) => (
                    <div
                        key={idx}
                        className="group rounded-2xl overflow-hidden transition-all duration-400"
                        style={{
                            background: 'var(--bg-card)',
                            border: '1px solid var(--border-subtle)',
                            backdropFilter: 'blur(12px)',
                        }}
                    >
                        <div className="relative overflow-hidden" style={{ background: 'rgba(0,0,0,0.3)' }}>
                            <img
                                src={`data:image/png;base64,${img.src}`}
                                alt={img.label}
                                className="w-full h-44 object-contain transition-transform duration-600 group-hover:scale-105"
                            />
                            {/* Top accent line */}
                            <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: img.accent, opacity: 0.6 }} />
                        </div>
                        <div className="px-4 py-3 flex items-center gap-2.5">
                            <span className="text-sm">{img.icon}</span>
                            <p className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-[0.12em]">
                                {img.label}
                            </p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
