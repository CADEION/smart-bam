import { useState, useRef } from 'react'
import axios from 'axios'

const loadingSteps = [
    { text: 'Preprocessing image data…', icon: '🖼️' },
    { text: 'Running frequency analysis…', icon: '📊' },
    { text: 'Evaluating deepfake model…', icon: '🧠' },
    { text: 'Computing anomaly detection…', icon: '📡' },
    { text: 'Generating authenticity score…', icon: '⚡' },
]

const decisionStyle = {
    'LIKELY AUTHENTIC': { bg: 'rgba(16,185,129,0.08)', color: 'var(--color-success)', border: 'rgba(16,185,129,0.3)', icon: '✅', label: 'LIKELY AUTHENTIC', desc: 'No significant signs of manipulation detected in this image.' },
    SUSPICIOUS: { bg: 'rgba(245,158,11,0.08)', color: 'var(--color-warning)', border: 'rgba(245,158,11,0.3)', icon: '⚠️', label: 'SUSPICIOUS', desc: 'Anomalies detected. Further analysis recommended.' },
    DEEPFAKE: { bg: 'rgba(239,68,68,0.1)', color: 'var(--color-danger)', border: 'rgba(239,68,68,0.4)', icon: '🔴', label: 'DEEPFAKE DETECTED', desc: 'High probability of AI-generated or synthetically manipulated content.' },
}

export default function Analyze() {
    const [file, setFile] = useState(null)
    const [preview, setPreview] = useState(null)
    const [fileInfo, setFileInfo] = useState(null)
    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(false)
    const [step, setStep] = useState(0)
    const [error, setError] = useState(null)
    const ref = useRef(null)
    const [drag, setDrag] = useState(false)

    const handleFile = (f) => {
        if (!f) return
        setFile(f); setFileInfo({ name: f.name, size: (f.size / 1024).toFixed(1) + ' KB' })
        const r = new FileReader(); r.onload = e => setPreview(e.target.result); r.readAsDataURL(f)
        setResult(null); setError(null)
    }

    const handleAnalyze = async () => {
        if (!file) return
        setLoading(true); setStep(0); setError(null); setResult(null)
        const iv = setInterval(() => setStep(p => (p + 1) % loadingSteps.length), 1000)
        try {
            const fd = new FormData(); fd.append('file', file)
            const res = await axios.post('/api/analyze', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
            setResult(res.data)
        } catch (e) { setError(e.response?.data?.detail || 'Analysis failed') }
        finally { clearInterval(iv); setLoading(false) }
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap-section)' }}>
            <div>
                <h2 className="page-title">Analyze</h2>
                <p className="page-subtitle">Run the full AI detection pipeline on any image — no signature required.</p>
            </div>

            {/* Upload + Analyze */}
            <div className="grid grid-cols-1 lg:grid-cols-3" style={{ gap: 'var(--gap-card)' }}>
                <div className="lg:col-span-2">
                    <div className={`relative rounded-2xl cursor-pointer group transition-all ${loading ? 'opacity-40 pointer-events-none' : ''}`}
                        style={{ border: drag ? '2px solid var(--color-primary)' : '2px dashed var(--border-subtle)', background: drag ? 'rgba(59,130,246,0.05)' : 'var(--bg-secondary)' }}
                        onDragEnter={e => { e.preventDefault(); setDrag(true) }} onDragLeave={e => { e.preventDefault(); setDrag(false) }}
                        onDragOver={e => e.preventDefault()}
                        onDrop={e => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files?.[0]) }}
                        onClick={() => ref.current?.click()}>
                        <input ref={ref} type="file" accept="image/*" onChange={e => handleFile(e.target.files?.[0])} className="hidden" />
                        {preview ? (
                            <div style={{ padding: '20px' }} className="animate-fade">
                                <div className="rounded-xl overflow-hidden mx-auto" style={{ maxWidth: '280px', boxShadow: 'var(--shadow-md)' }}>
                                    <img src={preview} alt="" className="w-full object-contain" style={{ maxHeight: '180px', background: '#000' }} />
                                </div>
                                <div className="text-center mt-3">
                                    <p className="text-sm font-semibold text-[var(--text-primary)]">{fileInfo?.name}</p>
                                    <p className="text-xs text-[var(--text-muted)]">{fileInfo?.size} · Click to replace</p>
                                </div>
                            </div>
                        ) : (
                            <div className="py-10 px-8 text-center">
                                <div className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform"
                                    style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.15)' }}>
                                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-purple)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                                    </svg>
                                </div>
                                <p className="text-[var(--text-primary)] font-semibold">Drop any image here</p>
                                <p className="text-sm text-[var(--text-muted)]">or <span className="text-[var(--color-purple)] font-medium">click to upload</span></p>
                                <p className="text-[11px] text-[var(--text-muted)] mt-2">Supported: JPG, PNG</p>
                            </div>
                        )}
                    </div>
                </div>
                <div className="flex flex-col justify-center">
                    <button onClick={handleAnalyze} disabled={!file || loading} className="btn w-full" style={{
                        padding: '14px 24px', background: 'var(--color-purple)', color: '#fff',
                        boxShadow: '0 4px 14px rgba(139,92,246,0.3)',
                    }}>
                        {loading ? '⏳ Analyzing…' : '🧠 Run AI Analysis'}
                    </button>
                </div>
            </div>

            {/* Loading */}
            {loading && (
                <div className="card text-center animate-glow" style={{ padding: '48px 16px' }}>
                    <div className="inline-flex items-center gap-3 mb-5">
                        <div className="w-5 h-5 border-2 rounded-full" style={{ borderColor: 'var(--color-purple)', borderTopColor: 'transparent', animation: 'spin-slow 0.8s linear infinite' }} />
                        <span className="text-base font-bold" style={{ color: 'var(--color-purple)' }}>Running AI pipeline</span>
                    </div>
                    <div className="max-w-xs mx-auto" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {loadingSteps.map((s, i) => (
                            <div key={i} className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-500 ${i === step ? 'font-semibold' : i < step ? 'opacity-50' : 'opacity-25'
                                }`} style={{ color: i === step ? 'var(--color-purple)' : i < step ? 'var(--color-success)' : 'var(--text-muted)' }}>
                                <span>{i < step ? '✓' : s.icon}</span><span>{s.text}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {error && <div className="card text-center animate-fade" style={{ padding: '32px', borderColor: 'rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.04)' }}><p className="text-[var(--color-danger)] font-semibold">❌ {error}</p></div>}

            {/* Result */}
            {result && (
                <div className="animate-slide" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap-card)' }}>
                    {/* Decision Banner */}
                    {(() => {
                        const d = decisionStyle[result.decision] || decisionStyle['LIKELY AUTHENTIC']
                        return (
                            <div className="card" style={{ background: d.bg, borderColor: d.border, boxShadow: `0 8px 32px ${d.border}`, padding: '28px' }}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl"
                                            style={{ background: `${d.color}12`, border: `1px solid ${d.color}25` }}>{d.icon}</div>
                                        <div>
                                            <h2 className="text-2xl font-black" style={{ color: d.color }}>{d.label}</h2>
                                            <p className="text-sm text-[var(--text-secondary)] mt-0.5">{d.desc}</p>
                                        </div>
                                    </div>
                                    <div className="text-right pl-4">
                                        <p className="text-[10px] uppercase tracking-[0.15em] font-bold text-[var(--text-muted)] mb-1">Confidence</p>
                                        <p className="text-4xl font-black tabular-nums" style={{ color: d.color }}>
                                            {(result.confidence * 100).toFixed(1)}<span className="text-lg font-bold ml-0.5">%</span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )
                    })()}

                    {/* Metrics */}
                    <div className="grid grid-cols-1 md:grid-cols-2" style={{ gap: 'var(--gap-card)' }}>
                        <div className="card animate-fade">
                            <div className="flex items-center gap-2 mb-3 pb-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                                <span>🧠</span><h4 className="text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">Deepfake Detection</h4>
                            </div>
                            <p className="text-3xl font-black tabular-nums mb-1" style={{ color: result.deepfake_probability > 0.7 ? 'var(--color-danger)' : result.deepfake_probability > 0.4 ? 'var(--color-warning)' : 'var(--color-success)' }}>
                                {(result.deepfake_probability * 100).toFixed(1)}%
                            </p>
                            <p className="text-xs text-[var(--text-muted)]">
                                {result.deepfake_probability > 0.7 ? 'High risk of AI-generated content' : result.deepfake_probability > 0.4 ? 'Moderate manipulation indicators' : 'Low probability of synthetic content'}
                            </p>
                        </div>
                        <div className="card animate-fade" style={{ animationDelay: '0.1s' }}>
                            <div className="flex items-center gap-2 mb-3 pb-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                                <span>📡</span><h4 className="text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">Anomaly Detection</h4>
                            </div>
                            <p className="text-3xl font-black tabular-nums mb-1" style={{ color: result.anomaly_score > 0.15 ? 'var(--color-danger)' : 'var(--color-success)' }}>
                                {result.anomaly_score?.toFixed(4)}
                            </p>
                            <p className="text-xs text-[var(--text-muted)]">
                                {result.anomaly_score > 0.15 ? 'Anomalous patterns detected in the image' : 'No significant anomalies detected'}
                            </p>
                        </div>
                    </div>

                    {/* Analyzed Image */}
                    {result.image && (
                        <div>
                            <h3 className="section-title">Analyzed Image</h3>
                            <div className="card" style={{ padding: 0, overflow: 'hidden', maxWidth: '400px' }}>
                                <div style={{ background: '#0a0f1a' }}>
                                    <img src={`data:image/png;base64,${result.image}`} alt="Analyzed" className="w-full object-contain" style={{ height: '240px' }} />
                                </div>
                                <div className="px-4 py-3" style={{ borderTop: '2px solid var(--color-purple)' }}>
                                    <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">Processed Image</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
