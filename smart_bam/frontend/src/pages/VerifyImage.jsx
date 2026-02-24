import { useState, useRef } from 'react'
import axios from 'axios'

const loadingSteps = [
    { text: 'Scanning all stored signatures…', icon: '🔍' },
    { text: 'Matching against watermarks…', icon: '📡' },
    { text: 'Running deepfake analysis…', icon: '🧠' },
    { text: 'Evaluating anomaly model…', icon: '📊' },
    { text: 'Computing authenticity score…', icon: '⚡' },
]

const decisionStyle = {
    AUTHENTIC: { bg: 'rgba(16,185,129,0.08)', color: 'var(--color-success)', border: 'rgba(16,185,129,0.3)', icon: '✅', label: 'AUTHENTIC', desc: 'Watermark verified successfully. Image integrity confirmed.' },
    SUSPICIOUS: { bg: 'rgba(245,158,11,0.08)', color: 'var(--color-warning)', border: 'rgba(245,158,11,0.3)', icon: '⚠️', label: 'SUSPICIOUS', desc: 'Anomalies detected. Further review recommended.' },
    TAMPERED: { bg: 'rgba(239,68,68,0.08)', color: 'var(--color-danger)', border: 'rgba(239,68,68,0.3)', icon: '🚫', label: 'TAMPERED', desc: 'Signature broken. Image has been modified after signing.' },
    DEEPFAKE: { bg: 'rgba(239,68,68,0.1)', color: 'var(--color-danger)', border: 'rgba(239,68,68,0.4)', icon: '🔴', label: 'DEEPFAKE DETECTED', desc: 'High probability of AI-generated or synthetically manipulated content.' },
    UNKNOWN: { bg: 'rgba(107,114,128,0.08)', color: 'var(--text-secondary)', border: 'rgba(107,114,128,0.3)', icon: '❓', label: 'NO MATCH', desc: 'No matching signature found. Image may not have been signed with this system.' },
}

function UploadZone({ onFile, preview, fileInfo, disabled }) {
    const [drag, setDrag] = useState(false)
    const ref = useRef(null)
    return (
        <div className={`relative rounded-2xl cursor-pointer group transition-all ${disabled ? 'opacity-40 pointer-events-none' : ''}`}
            style={{ border: drag ? '2px solid var(--color-primary)' : '2px dashed var(--border-subtle)', background: drag ? 'rgba(59,130,246,0.05)' : 'var(--bg-secondary)' }}
            onDragEnter={e => { e.preventDefault(); setDrag(true) }} onDragLeave={e => { e.preventDefault(); setDrag(false) }}
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); setDrag(false); onFile(e.dataTransfer.files?.[0]) }}
            onClick={() => ref.current?.click()}>
            <input ref={ref} type="file" accept="image/*" onChange={e => onFile(e.target.files?.[0])} className="hidden" />
            {preview ? (
                <div style={{ padding: '20px' }} className="animate-fade">
                    <div className="rounded-xl overflow-hidden mx-auto" style={{ maxWidth: '280px', boxShadow: 'var(--shadow-md)' }}>
                        <img src={preview} alt="" className="w-full object-contain" style={{ maxHeight: '160px', background: '#000' }} />
                    </div>
                    <p className="text-sm font-semibold text-center mt-3 text-[var(--text-primary)]">{fileInfo?.name}</p>
                    <p className="text-xs text-center text-[var(--text-muted)]">{fileInfo?.size} · Click to replace</p>
                </div>
            ) : (
                <div className="py-10 px-8 text-center">
                    <div className="w-12 h-12 mx-auto rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform"
                        style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.15)' }}>
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                    </div>
                    <p className="text-[var(--text-primary)] font-semibold">Drop any image here</p>
                    <p className="text-sm text-[var(--text-muted)]">or <span className="text-[var(--color-primary)] font-medium">click to upload</span></p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-2">Supported: JPG, PNG, HEIC, WebP</p>
                </div>
            )}
        </div>
    )
}

function ConfidenceRing({ value, decision }) {
    const pct = Math.round(value * 100)
    const r = 42, circ = 2 * Math.PI * r, offset = circ - value * circ
    const col = decision === 'AUTHENTIC' ? 'var(--color-success)' : decision === 'SUSPICIOUS' ? 'var(--color-warning)' : 'var(--color-danger)'
    return (
        <div className="card flex flex-col items-center animate-fade" style={{ padding: '24px' }}>
            <div className="relative" style={{ width: '120px', height: '120px' }}>
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(59,130,246,0.08)" strokeWidth="5" />
                    <circle cx="50" cy="50" r={r} fill="none" stroke={col} strokeWidth="5" strokeLinecap="round"
                        strokeDasharray={circ} strokeDashoffset={offset}
                        style={{ transition: 'stroke-dashoffset 1.5s cubic-bezier(0.16,1,0.3,1)', filter: `drop-shadow(0 0 6px ${col})` }} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-black tabular-nums" style={{ color: col }}>{pct}</span>
                    <span className="text-[10px] font-bold" style={{ color: col, opacity: 0.7 }}>%</span>
                </div>
            </div>
            <p className="text-[10px] uppercase tracking-[0.12em] font-bold text-[var(--text-muted)] mt-3">Confidence</p>
        </div>
    )
}

export default function VerifyImage() {
    const [file, setFile] = useState(null)
    const [preview, setPreview] = useState(null)
    const [fileInfo, setFileInfo] = useState(null)
    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(false)
    const [step, setStep] = useState(0)
    const [error, setError] = useState(null)

    const handleFile = (f) => {
        if (!f) return
        setFile(f); setFileInfo({ name: f.name, size: (f.size / 1024).toFixed(1) + ' KB' })
        const r = new FileReader(); r.onload = e => setPreview(e.target.result); r.readAsDataURL(f)
        setResult(null); setError(null)
    }

    const handleVerify = async () => {
        if (!file) return
        setLoading(true); setStep(0); setError(null); setResult(null)
        const iv = setInterval(() => setStep(p => (p + 1) % loadingSteps.length), 1000)
        try {
            const fd = new FormData(); fd.append('file', file)
            const res = await axios.post('/api/verify-auto', fd)
            setResult(res.data)
        } catch (e) { setError(e.response?.data?.detail || e.response?.data?.message || 'Verification failed') }
        finally { clearInterval(iv); setLoading(false) }
    }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap-section)' }}>
            <div>
                <h2 className="page-title">Verify Image</h2>
                <p className="page-subtitle">Upload any image — the system automatically checks it against all stored signatures.</p>
            </div>

            {/* Upload + Verify Button */}
            <div className="grid grid-cols-1 lg:grid-cols-3" style={{ gap: 'var(--gap-card)' }}>
                <div className="lg:col-span-2">
                    <UploadZone onFile={handleFile} preview={preview} fileInfo={fileInfo} disabled={loading} />
                </div>
                <div className="flex flex-col justify-center">
                    <button onClick={handleVerify} disabled={!file || loading} className="btn btn-primary w-full" style={{ padding: '14px 24px' }}>
                        {loading ? '⏳ Verifying…' : '🔍 Verify Integrity'}
                    </button>
                    <p className="text-[11px] text-[var(--text-muted)] text-center mt-3">
                        Automatically matches against all stored signatures
                    </p>
                </div>
            </div>

            {/* Loading */}
            {loading && (
                <div className="card text-center animate-glow" style={{ padding: '48px 16px' }}>
                    <div className="inline-flex items-center gap-3 mb-5">
                        <div className="w-5 h-5 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" style={{ animation: 'spin-slow 0.8s linear infinite' }} />
                        <span className="text-base font-bold text-[var(--color-primary)]">Scanning all signatures</span>
                    </div>
                    <div className="max-w-xs mx-auto" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {loadingSteps.map((s, i) => (
                            <div key={i} className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all duration-500 ${i === step ? 'font-semibold' : i < step ? 'opacity-50' : 'opacity-25'
                                }`} style={{ color: i === step ? 'var(--color-primary)' : i < step ? 'var(--color-success)' : 'var(--text-muted)' }}>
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
                        const d = decisionStyle[result.final_decision] || decisionStyle.UNKNOWN
                        return (
                            <div className="card" style={{ background: d.bg, borderColor: d.border, boxShadow: `0 8px 32px ${d.border}`, padding: '28px' }}>
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl"
                                            style={{ background: `${d.color}12`, border: `1px solid ${d.color}25` }}>{d.icon}</div>
                                        <div>
                                            <h2 className="text-2xl font-black" style={{ color: d.color }}>{d.label}</h2>
                                            <p className="text-sm text-[var(--text-secondary)] mt-0.5 max-w-lg">{d.desc}</p>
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

                    {/* Matched signature badge */}
                    {result.matched_signature && (
                        <div className="card flex items-center gap-4" style={{ padding: '12px 16px', background: 'rgba(59,130,246,0.04)', borderColor: 'rgba(59,130,246,0.2)' }}>
                            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: 'rgba(59,130,246,0.1)' }}>🔑</div>
                            <div>
                                <p className="text-xs font-bold text-[var(--color-primary)]">Matched Signature</p>
                                <p className="font-mono text-sm font-black tracking-wider text-[var(--color-info)]">{result.matched_signature}</p>
                            </div>
                        </div>
                    )}

                    {/* Hash indicator */}
                    {result.hash_match !== undefined && (
                        <div className="card flex items-center gap-4" style={{
                            background: result.hash_match ? 'rgba(16,185,129,0.04)' : 'rgba(239,68,68,0.04)',
                            borderColor: result.hash_match ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)',
                        }}>
                            <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl"
                                style={{ background: result.hash_match ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)' }}>
                                {result.hash_match ? '🔒' : '🔓'}
                            </div>
                            <div>
                                <p className="font-extrabold" style={{ color: result.hash_match ? 'var(--color-success)' : 'var(--color-danger)' }}>
                                    Signature {result.hash_match ? 'INTACT' : 'BROKEN'}
                                </p>
                                <p className="text-sm text-[var(--text-secondary)]">
                                    {result.hash_match ? 'Every pixel matches. Image unmodified.' : 'Hash mismatch detected. Image has been altered.'}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Metrics Row */}
                    {result.psnr !== undefined && (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4" style={{ gap: 'var(--gap-card)' }}>
                            <div className="card animate-fade">
                                <div className="flex items-center gap-2 mb-3 pb-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                                    <span>🔐</span><h4 className="text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">Watermark Verification</h4>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <div className="flex justify-between"><span className="text-xs text-[var(--text-muted)]">Status</span>
                                        <span className="text-xs font-bold" style={{ color: result.hash_match ? 'var(--color-success)' : 'var(--color-danger)' }}>{result.watermark_status}</span></div>
                                    <div className="flex justify-between"><span className="text-xs text-[var(--text-muted)]">PSNR</span>
                                        <span className="text-xs font-bold tabular-nums text-[var(--text-primary)]">{result.psnr} dB</span></div>
                                    <div className="flex justify-between"><span className="text-xs text-[var(--text-muted)]">SSIM</span>
                                        <span className="text-xs font-bold tabular-nums text-[var(--text-primary)]">{result.ssim}</span></div>
                                </div>
                            </div>

                            <div className="card animate-fade" style={{ animationDelay: '0.08s' }}>
                                <div className="flex items-center gap-2 mb-3 pb-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                                    <span>🧠</span><h4 className="text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">Deepfake Detection</h4>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <div className="flex justify-between"><span className="text-xs text-[var(--text-muted)]">Probability</span>
                                        <span className="text-xs font-bold" style={{ color: result.deepfake_probability > 0.7 ? 'var(--color-danger)' : 'var(--color-success)' }}>
                                            {(result.deepfake_probability * 100).toFixed(1)}%</span></div>
                                    <div className="flex justify-between"><span className="text-xs text-[var(--text-muted)]">Risk Level</span>
                                        <span className="text-xs font-bold" style={{ color: result.deepfake_probability > 0.7 ? 'var(--color-danger)' : result.deepfake_probability > 0.4 ? 'var(--color-warning)' : 'var(--color-success)' }}>
                                            {result.deepfake_probability > 0.7 ? 'High' : result.deepfake_probability > 0.4 ? 'Moderate' : 'Low'}</span></div>
                                </div>
                            </div>

                            <div className="card animate-fade" style={{ animationDelay: '0.16s' }}>
                                <div className="flex items-center gap-2 mb-3 pb-3" style={{ borderBottom: '1px solid var(--border-subtle)' }}>
                                    <span>📡</span><h4 className="text-xs font-bold uppercase tracking-wide text-[var(--text-primary)]">Anomaly Detection</h4>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <div className="flex justify-between"><span className="text-xs text-[var(--text-muted)]">Score</span>
                                        <span className="text-xs font-bold tabular-nums text-[var(--text-primary)]">{result.anomaly_score?.toFixed(4)}</span></div>
                                    <div className="flex justify-between"><span className="text-xs text-[var(--text-muted)]">Status</span>
                                        <span className="text-xs font-bold" style={{ color: result.anomaly_score > 0.15 ? 'var(--color-danger)' : 'var(--color-success)' }}>
                                            {result.anomaly_score > 0.15 ? 'Anomaly' : 'Normal'}</span></div>
                                </div>
                            </div>

                            <ConfidenceRing value={result.confidence} decision={result.final_decision} />
                        </div>
                    )}

                    {/* Image comparison */}
                    {result.original_image && (
                        <div>
                            <h3 className="section-title">Image Comparison</h3>
                            <div className="grid grid-cols-2 lg:grid-cols-4" style={{ gap: 'var(--gap-card)' }}>
                                {[
                                    { src: result.original_image, label: 'Original', c: 'var(--color-primary)' },
                                    { src: result.signed_image, label: 'Watermarked', c: 'var(--color-success)' },
                                    { src: result.uploaded_image, label: 'Uploaded', c: 'var(--color-info)' },
                                    { src: result.heatmap, label: 'Heatmap', c: 'var(--color-warning)' },
                                ].filter(i => i.src).map((img, idx) => (
                                    <div key={idx} className="card group" style={{ padding: 0, overflow: 'hidden' }}>
                                        <div className="overflow-hidden" style={{ background: '#0a0f1a' }}>
                                            <img src={`data:image/png;base64,${img.src}`} alt={img.label}
                                                className="w-full object-contain transition-transform duration-400 group-hover:scale-105"
                                                style={{ height: '160px' }} />
                                        </div>
                                        <div className="px-3 py-2.5" style={{ borderTop: `2px solid ${img.c}` }}>
                                            <p className="text-[10px] font-bold uppercase tracking-wide text-[var(--text-muted)]">{img.label}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
