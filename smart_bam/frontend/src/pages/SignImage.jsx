import { useState, useRef } from 'react'
import axios from 'axios'

const loadingSteps = [
    { text: 'Embedding watermark pattern…', icon: '🔐' },
    { text: 'Running frequency analysis…', icon: '📊' },
    { text: 'Computing integrity hash…', icon: '📝' },
    { text: 'Storing signature reference…', icon: '💾' },
]

function UploadZone({ onFile, preview, fileInfo, disabled }) {
    const [drag, setDrag] = useState(false)
    const ref = useRef(null)
    const handle = (f) => { if (f) onFile(f) }

    return (
        <div className={`relative rounded-2xl cursor-pointer group transition-all duration-300 ${disabled ? 'opacity-40 pointer-events-none' : ''}`}
            style={{
                border: drag ? '2px solid var(--color-primary)' : '2px dashed var(--border-subtle)',
                background: drag ? 'rgba(59,130,246,0.05)' : 'var(--bg-secondary)',
            }}
            onDragEnter={e => { e.preventDefault(); setDrag(true) }}
            onDragLeave={e => { e.preventDefault(); setDrag(false) }}
            onDragOver={e => e.preventDefault()}
            onDrop={e => { e.preventDefault(); setDrag(false); handle(e.dataTransfer.files?.[0]) }}
            onClick={() => ref.current?.click()}>
            <input ref={ref} type="file" accept="image/*" onChange={e => handle(e.target.files?.[0])} className="hidden" />

            {preview ? (
                <div style={{ padding: '20px' }} className="animate-fade">
                    <div className="rounded-xl overflow-hidden mx-auto" style={{ maxWidth: '280px', boxShadow: 'var(--shadow-md)' }}>
                        <img src={preview} alt="Preview" className="w-full object-contain" style={{ maxHeight: '180px', background: '#000' }} />
                    </div>
                    <div className="text-center mt-3">
                        <p className="text-sm font-semibold text-[var(--text-primary)] truncate">{fileInfo?.name}</p>
                        <p className="text-xs text-[var(--text-muted)]">{fileInfo?.size} · Click to replace</p>
                    </div>
                </div>
            ) : (
                <div className="py-10 px-8 text-center">
                    <div className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110"
                        style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.15)' }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-primary)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                    </div>
                    <p className="text-[var(--text-primary)] font-semibold mb-0.5">Drop image here</p>
                    <p className="text-sm text-[var(--text-muted)]">or <span className="text-[var(--color-primary)] font-medium">click to upload</span></p>
                    <p className="text-[11px] text-[var(--text-muted)] mt-3">Supported: JPG, PNG</p>
                </div>
            )}
        </div>
    )
}

export default function SignImage() {
    const [file, setFile] = useState(null)
    const [preview, setPreview] = useState(null)
    const [fileInfo, setFileInfo] = useState(null)
    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(false)
    const [step, setStep] = useState(0)
    const [error, setError] = useState(null)
    const [copied, setCopied] = useState(false)

    const handleFile = (f) => {
        setFile(f)
        setFileInfo({ name: f.name, size: (f.size / 1024).toFixed(1) + ' KB' })
        const r = new FileReader()
        r.onload = e => setPreview(e.target.result)
        r.readAsDataURL(f)
        setResult(null); setError(null)
    }

    const handleSign = async () => {
        if (!file) return
        setLoading(true); setStep(0); setError(null)
        const iv = setInterval(() => setStep(p => (p + 1) % loadingSteps.length), 1100)
        try {
            const fd = new FormData(); fd.append('file', file)
            const res = await axios.post('/api/sign', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
            setResult(res.data)
        } catch (e) { setError(e.response?.data?.detail || 'Signing failed') }
        finally { clearInterval(iv); setLoading(false) }
    }

    const copy = () => { navigator.clipboard.writeText(result.signature_id); setCopied(true); setTimeout(() => setCopied(false), 2000) }

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap-section)' }}>
            <div>
                <h2 className="page-title">Sign Image</h2>
                <p className="page-subtitle">Upload an image to embed an invisible watermark. Download the signed version and use the Signature ID to verify later.</p>
            </div>

            {/* Upload + Action */}
            <div className="grid grid-cols-1 lg:grid-cols-3" style={{ gap: 'var(--gap-card)' }}>
                <div className="lg:col-span-2">
                    <UploadZone onFile={handleFile} preview={preview} fileInfo={fileInfo} disabled={loading} />
                </div>
                <div className="flex flex-col justify-center" style={{ gap: '12px' }}>
                    <button onClick={handleSign} disabled={!file || loading} className="btn btn-primary w-full" style={{ padding: '14px 24px' }}>
                        {loading ? '⏳ Signing…' : '✍️ Sign & Protect'}
                    </button>
                    {file && !loading && !result && (
                        <p className="text-xs text-[var(--text-muted)] text-center">
                            Ready: <span className="text-[var(--color-info)] font-medium">{file.name}</span>
                        </p>
                    )}
                </div>
            </div>

            {/* Loading */}
            {loading && (
                <div className="card text-center animate-glow" style={{ padding: '48px 16px' }}>
                    <div className="inline-flex items-center gap-3 mb-5">
                        <div className="w-5 h-5 border-2 border-[var(--color-primary)] border-t-transparent rounded-full" style={{ animation: 'spin-slow 0.8s linear infinite' }} />
                        <span className="text-base font-bold text-[var(--color-primary)]">Signing in progress</span>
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

            {error && (
                <div className="card text-center animate-fade" style={{ padding: '32px', borderColor: 'rgba(239,68,68,0.3)', background: 'rgba(239,68,68,0.04)' }}>
                    <p className="text-[var(--color-danger)] font-semibold">❌ {error}</p>
                </div>
            )}

            {/* Result */}
            {result && (
                <div className="animate-slide" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--gap-card)' }}>
                    {/* Success */}
                    <div className="card" style={{ borderColor: 'rgba(16,185,129,0.25)', background: 'rgba(16,185,129,0.04)' }}>
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl flex items-center justify-center"
                                style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)' }}>
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--color-success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-lg font-extrabold text-[var(--color-success)]">Image Signed Successfully</h3>
                                <p className="text-sm text-[var(--text-secondary)]">Watermark embedded. Download and save the Signature ID below.</p>
                            </div>
                        </div>
                    </div>

                    {/* Signature ID + Actions */}
                    <div className="card flex items-center justify-between flex-wrap" style={{ gap: '16px' }}>
                        <div>
                            <p className="text-[10px] uppercase tracking-[0.2em] font-bold text-[var(--text-muted)] mb-1">Signature ID</p>
                            <p className="text-3xl font-mono font-black tracking-[0.12em]" style={{ color: 'var(--color-info)' }}>{result.signature_id}</p>
                        </div>
                        <div className="flex gap-3">
                            <button onClick={copy} className="btn btn-secondary text-sm">
                                {copied ? '✓ Copied' : '📋 Copy ID'}
                            </button>
                            <button onClick={() => window.open(`/api/download/${result.signature_id}`, '_blank')} className="btn btn-primary text-sm">
                                ⬇️ Download Signed Image
                            </button>
                        </div>
                    </div>

                    {/* Watermark Preview (images side-by-side) */}
                    <div>
                        <h3 className="section-title">Watermark Preview</h3>
                        <div className="grid grid-cols-1 md:grid-cols-3" style={{ gap: 'var(--gap-card)' }}>
                            {[
                                { src: result.original_image, label: 'Original', color: 'var(--color-primary)' },
                                { src: result.signed_image, label: 'Watermarked', color: 'var(--color-success)' },
                                { src: result.heatmap, label: 'Heatmap', color: 'var(--color-warning)' },
                            ].map((img, i) => (
                                <div key={i} className="card group" style={{ padding: 0, overflow: 'hidden' }}>
                                    <div className="overflow-hidden" style={{ background: '#0a0f1a' }}>
                                        <img src={`data:image/png;base64,${img.src}`} alt={img.label}
                                            className="w-full object-contain transition-transform duration-400 group-hover:scale-105"
                                            style={{ height: '180px' }} />
                                    </div>
                                    <div className="flex items-center gap-2 px-4 py-3" style={{ borderTop: `2px solid ${img.color}` }}>
                                        <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">{img.label}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Metrics */}
                    <div className="grid grid-cols-2" style={{ gap: 'var(--gap-card)' }}>
                        <div className="card" style={{ background: 'rgba(59,130,246,0.04)', borderColor: 'rgba(59,130,246,0.15)' }}>
                            <p className="text-[10px] uppercase tracking-[0.12em] font-bold text-[var(--text-muted)] mb-1">PSNR</p>
                            <p className="text-2xl font-black tabular-nums" style={{ color: 'var(--color-primary)' }}>
                                {result.psnr} <span className="text-sm font-semibold text-[var(--text-muted)]">dB</span>
                            </p>
                        </div>
                        <div className="card" style={{ background: 'rgba(139,92,246,0.04)', borderColor: 'rgba(139,92,246,0.15)' }}>
                            <p className="text-[10px] uppercase tracking-[0.12em] font-bold text-[var(--text-muted)] mb-1">SSIM</p>
                            <p className="text-2xl font-black tabular-nums" style={{ color: 'var(--color-purple)' }}>{result.ssim}</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
