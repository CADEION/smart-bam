import { useState, useEffect } from 'react'
import axios from 'axios'
import UploadBox from '../components/UploadBox'
import DecisionBanner from '../components/DecisionBanner'
import ResultCard, { MetricRow } from '../components/ResultCard'
import ImageComparison from '../components/ImageComparison'
import ConfidenceMeter from '../components/ConfidenceMeter'

const loadingSteps = [
    { text: 'Looking up signature…', icon: '🔍' },
    { text: 'Comparing against reference…', icon: '📡' },
    { text: 'Running deepfake analysis…', icon: '🧠' },
    { text: 'Computing integrity metrics…', icon: '📊' },
    { text: 'Fusing decision signals…', icon: '⚡' },
]

export default function Verify() {
    const [file, setFile] = useState(null)
    const [signatureId, setSignatureId] = useState('')
    const [result, setResult] = useState(null)
    const [loading, setLoading] = useState(false)
    const [loadingStep, setLoadingStep] = useState(0)
    const [error, setError] = useState(null)
    const [signatures, setSignatures] = useState([])

    useEffect(() => {
        axios.get('/api/signatures').then((res) => {
            setSignatures(res.data.signatures || [])
        }).catch(() => { })
    }, [])

    const handleVerify = async () => {
        if (!file || !signatureId.trim()) return
        setLoading(true)
        setResult(null)
        setError(null)
        setLoadingStep(0)

        const interval = setInterval(() => {
            setLoadingStep((prev) => (prev + 1) % loadingSteps.length)
        }, 1000)

        try {
            const formData = new FormData()
            formData.append('file', file)
            formData.append('signature_id', signatureId.trim().toUpperCase())
            const res = await axios.post('/api/verify', formData)
            setResult(res.data)
        } catch (err) {
            setError(err.response?.data?.detail || 'Verification failed. Check the signature ID.')
        } finally {
            clearInterval(interval)
            setLoading(false)
        }
    }

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div>
                <h2 className="text-2xl font-extrabold text-white tracking-tight">Verify Asset</h2>
                <p className="text-sm text-[var(--text-muted)] mt-1.5 font-medium max-w-xl">
                    Upload an image and enter the Signature ID to check if it has been tampered with since signing.
                </p>
            </div>

            {/* Upload + Signature ID + Verify */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 space-y-5">
                    <UploadBox onFileSelect={setFile} disabled={loading} />

                    {/* Signature ID Input */}
                    <div className="glass-card" style={{ padding: '20px 24px' }}>
                        <label className="block text-[10px] font-bold text-[var(--text-muted)] uppercase tracking-[0.15em] mb-3">
                            🔑 Signature ID
                        </label>
                        <input
                            type="text"
                            value={signatureId}
                            onChange={(e) => setSignatureId(e.target.value)}
                            placeholder="Enter signature ID (e.g. A1B2C3D4)"
                            className="w-full px-5 py-3.5 rounded-xl font-mono text-lg font-bold tracking-[0.1em] placeholder:font-sans placeholder:text-sm placeholder:tracking-normal placeholder:font-normal focus:outline-none transition-all duration-300"
                            style={{
                                background: 'rgba(5, 8, 16, 0.6)',
                                border: '1px solid var(--border-subtle)',
                                color: 'var(--accent-cyan)',
                            }}
                            onFocus={(e) => e.target.style.borderColor = 'var(--accent-blue)'}
                            onBlur={(e) => e.target.style.borderColor = 'var(--border-subtle)'}
                            disabled={loading}
                        />
                        {signatures.length > 0 && (
                            <div className="mt-4">
                                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-[0.15em] font-bold mb-2.5">
                                    Available Signatures
                                </p>
                                <div className="flex flex-wrap gap-2">
                                    {signatures.map((sig) => (
                                        <button
                                            key={sig}
                                            onClick={() => setSignatureId(sig)}
                                            className="font-mono text-xs font-bold tracking-wider px-3.5 py-2 rounded-xl transition-all duration-300"
                                            style={{
                                                background: signatureId === sig ? 'rgba(91, 141, 239, 0.12)' : 'rgba(5, 8, 16, 0.4)',
                                                color: signatureId === sig ? 'var(--accent-blue)' : 'var(--text-muted)',
                                                border: signatureId === sig
                                                    ? '1px solid rgba(91, 141, 239, 0.3)'
                                                    : '1px solid var(--border-subtle)',
                                            }}
                                        >
                                            {sig}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex flex-col justify-center gap-4">
                    <button
                        onClick={handleVerify}
                        disabled={!file || !signatureId.trim() || loading}
                        className="btn-primary w-full py-4 text-base"
                    >
                        {loading ? '⏳ Verifying…' : '🔍 Verify Integrity'}
                    </button>
                    {file && signatureId && !loading && (
                        <div className="glass-card py-3 px-4 text-center" style={{ padding: '12px 16px' }}>
                            <p className="text-xs text-[var(--text-muted)]">
                                Checking against <span className="font-mono font-bold text-[var(--accent-blue)]">{signatureId.toUpperCase()}</span>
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
                        <span className="text-lg font-bold text-[var(--accent-blue)]">Verifying integrity</span>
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

            {/* Results */}
            {result && (
                <div className="space-y-6 animate-slide-up">
                    {/* Decision Banner */}
                    <DecisionBanner decision={result.final_decision} confidence={result.confidence} />

                    {/* Hash Match Indicator */}
                    <div
                        className="glass-card flex items-center gap-5"
                        style={{
                            background: result.hash_match
                                ? 'linear-gradient(135deg, rgba(52, 211, 153, 0.06), rgba(34, 211, 238, 0.03))'
                                : 'linear-gradient(135deg, rgba(248, 113, 113, 0.06), rgba(251, 113, 133, 0.03))',
                            borderColor: result.hash_match
                                ? 'rgba(52, 211, 153, 0.2)'
                                : 'rgba(248, 113, 113, 0.2)',
                        }}
                    >
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                            style={{
                                background: result.hash_match ? 'rgba(52, 211, 153, 0.1)' : 'rgba(248, 113, 113, 0.1)',
                                border: `1px solid ${result.hash_match ? 'rgba(52, 211, 153, 0.2)' : 'rgba(248, 113, 113, 0.2)'}`,
                            }}>
                            {result.hash_match ? '🔒' : '🔓'}
                        </div>
                        <div>
                            <p className={`font-extrabold text-lg ${result.hash_match ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'}`}>
                                Signature {result.hash_match ? 'INTACT' : 'BROKEN'}
                            </p>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed mt-0.5">
                                {result.hash_match
                                    ? 'Every pixel matches the stored reference. The image has not been modified.'
                                    : 'The pixel-level hash does not match. This image has been modified since signing.'
                                }
                            </p>
                        </div>
                    </div>

                    {/* Metrics + Confidence */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <ResultCard title="Signature Check" icon="🔐" accent={result.hash_match ? 'green' : 'red'} delay={0}>
                            <MetricRow label="Status" value={result.watermark_status} highlight={result.hash_match ? 'good' : 'bad'} />
                            <MetricRow label="PSNR" value={result.psnr} unit="dB" highlight={result.psnr >= 25 ? 'good' : 'bad'} />
                            <MetricRow label="SSIM" value={result.ssim} highlight={result.ssim >= 0.85 ? 'good' : 'bad'} />
                        </ResultCard>

                        <ResultCard title="Deepfake Detection" icon="🧠" accent="purple" delay={1}>
                            <MetricRow
                                label="Probability"
                                value={`${(result.deepfake_probability * 100).toFixed(1)}%`}
                                highlight={result.deepfake_probability > 0.7 ? 'bad' : result.deepfake_probability > 0.4 ? 'warn' : 'good'}
                            />
                            <MetricRow
                                label="Assessment"
                                value={result.deepfake_probability > 0.7 ? 'High Risk' : result.deepfake_probability > 0.4 ? 'Moderate' : 'Low Risk'}
                                highlight={result.deepfake_probability > 0.7 ? 'bad' : result.deepfake_probability > 0.4 ? 'warn' : 'good'}
                            />
                        </ResultCard>

                        <ResultCard title="Anomaly Detection" icon="📡" accent="yellow" delay={2}>
                            <MetricRow label="Score" value={result.anomaly_score?.toFixed(4)} highlight={result.anomaly_score > 0.15 ? 'bad' : 'good'} />
                            <MetricRow label="Status" value={result.anomaly_score > 0.15 ? 'Anomaly' : 'Normal'} highlight={result.anomaly_score > 0.15 ? 'bad' : 'good'} />
                        </ResultCard>

                        <ConfidenceMeter value={result.confidence} />
                    </div>

                    {/* Image Comparison */}
                    <ImageComparison
                        original={result.original_image}
                        watermarked={result.signed_image}
                        uploaded={result.uploaded_image}
                        heatmap={result.heatmap}
                    />
                </div>
            )}
        </div>
    )
}
