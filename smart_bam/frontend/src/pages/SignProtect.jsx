import { useState } from 'react'
import axios from 'axios'
import UploadBox from '../components/UploadBox'

const loadingSteps = [
    { text: 'Generating watermark pattern…', icon: '🔐' },
    { text: 'Embedding signature via INN…', icon: '🧠' },
    { text: 'Computing integrity hash…', icon: '📝' },
    { text: 'Storing signature reference…', icon: '💾' },
]

export default function SignProtect() {
    const [file, setFile] = useState(null)
    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(false)
    const [loadingStep, setLoadingStep] = useState(0)
    const [error, setError] = useState(null)
    const [copied, setCopied] = useState(false)

    const handleSign = async () => {
        if (!file) return
        setLoading(true)
        setResult(null)
        setError(null)
        setLoadingStep(0)

        const interval = setInterval(() => {
            setLoadingStep((prev) => (prev + 1) % loadingSteps.length)
        }, 1100)

        try {
            const formData = new FormData()
            formData.append('file', file)
            const res = await axios.post('/api/sign', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            })
            setResult(res.data)
        } catch (err) {
            setError(err.response?.data?.detail || 'Signing failed. Please try again.')
        } finally {
            clearInterval(interval)
            setLoading(false)
        }
    }

    const handleDownload = () => {
        if (!result) return
        window.open(`/api/download/${result.signature_id}`, '_blank')
    }

    const copySignatureId = () => {
        if (!result) return
        navigator.clipboard.writeText(result.signature_id)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
    }

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-extrabold text-white tracking-tight">Sign & Protect</h2>
                <p className="text-sm text-[var(--text-muted)] mt-1.5 font-medium max-w-xl">
                    Upload an image to embed an invisible watermark. Download the signed version and use the Signature ID to verify its integrity later.
                </p>
            </div>

            {/* Upload + Sign */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                    <UploadBox onFileSelect={setFile} disabled={loading} />
                </div>
                <div className="flex flex-col justify-center gap-4">
                    <button
                        onClick={handleSign}
                        disabled={!file || loading}
                        className="btn-primary w-full py-4 text-base"
                    >
                        {loading ? '⏳ Signing…' : '✍️ Sign & Protect'}
                    </button>
                    {file && !loading && !result && (
                        <div className="glass-card py-3 px-4 text-center" style={{ padding: '12px 16px' }}>
                            <p className="text-xs text-[var(--text-muted)]">
                                Ready: <span className="text-[var(--accent-cyan)] font-medium">{file.name}</span>
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* Loading */}
            {loading && (
                <div className="glass-card text-center py-14 animate-pulse-glow">
                    <div className="inline-flex items-center gap-3 mb-6">
                        <div className="w-6 h-6 border-2 border-[var(--accent-blue)] border-t-transparent rounded-full"
                            style={{ animation: 'spin-slow 0.8s linear infinite' }} />
                        <span className="text-lg font-bold text-[var(--accent-blue)]">Signing in progress</span>
                    </div>

                    <div className="max-w-xs mx-auto space-y-3">
                        {loadingSteps.map((step, idx) => (
                            <div
                                key={idx}
                                className={`flex items-center gap-3 px-4 py-2 rounded-xl text-sm transition-all duration-500 ${idx === loadingStep
                                        ? 'bg-[var(--accent-blue)]/10 text-[var(--accent-blue)] font-semibold scale-105'
                                        : idx < loadingStep
                                            ? 'text-[var(--accent-green)] opacity-60'
                                            : 'text-[var(--text-muted)] opacity-30'
                                    }`}
                            >
                                <span>{idx < loadingStep ? '✓' : step.icon}</span>
                                <span>{step.text}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="glass-card text-center py-10 animate-fade-in"
                    style={{ borderColor: 'rgba(248, 113, 113, 0.3)', background: 'rgba(248, 113, 113, 0.04)' }}>
                    <p className="text-3xl mb-3">❌</p>
                    <p className="text-[var(--accent-red)] font-semibold">{error}</p>
                </div>
            )}

            {/* Result */}
            {result && (
                <div className="space-y-6 animate-slide-up">
                    {/* Success Banner */}
                    <div className="relative overflow-hidden rounded-2xl p-7"
                        style={{
                            background: 'linear-gradient(135deg, rgba(52, 211, 153, 0.1), rgba(34, 211, 238, 0.06))',
                            border: '1px solid rgba(52, 211, 153, 0.25)',
                            boxShadow: '0 8px 40px rgba(52, 211, 153, 0.08)',
                        }}>
                        <div className="flex items-center gap-5">
                            <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                                style={{ background: 'rgba(52, 211, 153, 0.12)', border: '1px solid rgba(52, 211, 153, 0.2)' }}>
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="text-xl font-extrabold text-[var(--accent-green)]">Image Signed Successfully</h3>
                                <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                                    A unique watermark signature has been embedded into your image.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Signature ID + Actions */}
                    <div className="glass-card">
                        <div className="flex items-center justify-between flex-wrap gap-6">
                            <div>
                                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-[0.2em] font-bold mb-2">
                                    Signature ID
                                </p>
                                <p className="text-3xl font-mono font-black text-[var(--accent-cyan)] tracking-[0.15em]">
                                    {result.signature_id}
                                </p>
                                <p className="text-xs text-[var(--text-muted)] mt-2 flex items-center gap-1.5">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="var(--accent-yellow)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                                        <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
                                    </svg>
                                    Save this ID — you'll need it to verify image integrity
                                </p>
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={copySignatureId}
                                    className="px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300"
                                    style={{
                                        background: copied ? 'rgba(52, 211, 153, 0.1)' : 'rgba(15, 23, 42, 0.5)',
                                        color: copied ? 'var(--accent-green)' : 'var(--text-primary)',
                                        border: copied ? '1px solid rgba(52, 211, 153, 0.3)' : '1px solid var(--border-subtle)',
                                    }}
                                >
                                    {copied ? '✓ Copied!' : '📋 Copy ID'}
                                </button>
                                <button onClick={handleDownload} className="btn-primary">
                                    ⬇️ Download Signed Image
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Image Comparison */}
                    <div>
                        <div className="flex items-center gap-3 mb-5">
                            <div className="w-8 h-8 rounded-xl flex items-center justify-center"
                                style={{ background: 'rgba(91, 141, 239, 0.1)', border: '1px solid rgba(91, 141, 239, 0.15)' }}>
                                📸
                            </div>
                            <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wide">
                                Signing Result
                            </h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[
                                { src: result.original_image, label: 'Original', icon: '🖼️', accent: 'var(--accent-blue)' },
                                { src: result.signed_image, label: 'Signed', icon: '✍️', accent: 'var(--accent-green)' },
                                { src: result.heatmap, label: 'Difference', icon: '🔥', accent: 'var(--accent-orange)' },
                            ].map((img, idx) => (
                                <div key={idx} className="group rounded-2xl overflow-hidden"
                                    style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
                                    <div className="relative overflow-hidden" style={{ background: 'rgba(0,0,0,0.3)' }}>
                                        <img
                                            src={`data:image/png;base64,${img.src}`}
                                            alt={img.label}
                                            className="w-full h-48 object-contain transition-transform duration-500 group-hover:scale-105"
                                        />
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

                    {/* Metrics */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="glass-card" style={{ background: 'rgba(91, 141, 239, 0.04)', borderColor: 'rgba(91, 141, 239, 0.12)' }}>
                            <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-[0.15em] font-bold mb-1">PSNR</p>
                            <p className="text-3xl font-black tabular-nums text-[var(--accent-blue)]">
                                {result.psnr}
                                <span className="text-sm font-semibold text-[var(--text-muted)] ml-1.5">dB</span>
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)] mt-1">Peak Signal-to-Noise Ratio — higher is better</p>
                        </div>
                        <div className="glass-card" style={{ background: 'rgba(167, 139, 250, 0.04)', borderColor: 'rgba(167, 139, 250, 0.12)' }}>
                            <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-[0.15em] font-bold mb-1">SSIM</p>
                            <p className="text-3xl font-black tabular-nums text-[var(--accent-purple)]">
                                {result.ssim}
                            </p>
                            <p className="text-[11px] text-[var(--text-muted)] mt-1">Structural Similarity — closer to 1.0 is better</p>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
