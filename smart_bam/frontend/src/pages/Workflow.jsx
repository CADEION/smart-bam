import { useState, useRef } from 'react'
import axios from 'axios'
import DecisionBanner from '../components/DecisionBanner'
import ResultCard, { MetricRow } from '../components/ResultCard'
import ImageComparison from '../components/ImageComparison'
import ConfidenceMeter from '../components/ConfidenceMeter'

/* ─── Step tracker labels ─── */
const STEPS = [
    { num: 1, label: 'Upload Image' },
    { num: 2, label: 'Sign & Download' },
    { num: 3, label: 'Re-upload to Verify' },
    { num: 4, label: 'Verification Result' },
]

/* ─── Loading step labels ─── */
const signSteps = [
    { text: 'Analysing image…', icon: '🔍' },
    { text: 'Generating watermark pattern…', icon: '🔐' },
    { text: 'Embedding signature via INN…', icon: '🧠' },
    { text: 'Computing integrity hash…', icon: '📝' },
]

const verifySteps = [
    { text: 'Looking up stored signature…', icon: '🔍' },
    { text: 'Comparing pixel hashes…', icon: '📡' },
    { text: 'Running deepfake analysis…', icon: '🧠' },
    { text: 'Computing integrity metrics…', icon: '📊' },
    { text: 'Fusing decision signals…', icon: '⚡' },
]

/* ─── Reusable upload zone ─── */
function UploadZone({ onFileSelect, label, sublabel, disabled, preview, fileInfo }) {
    const [dragActive, setDragActive] = useState(false)
    const inputRef = useRef(null)

    const handleFile = (file) => {
        if (!file) return
        onFileSelect(file)
    }

    return (
        <div
            className={`relative rounded-2xl cursor-pointer group transition-all duration-400 ${disabled ? 'opacity-40 pointer-events-none' : ''}`}
            style={{
                border: dragActive ? '2px solid var(--accent-blue)' : '2px dashed rgba(91,141,239,0.2)',
                background: dragActive ? 'rgba(91,141,239,0.06)' : 'rgba(15,23,42,0.4)',
                backdropFilter: 'blur(12px)',
            }}
            onDragEnter={(e) => { e.preventDefault(); setDragActive(true) }}
            onDragLeave={(e) => { e.preventDefault(); setDragActive(false) }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); setDragActive(false); handleFile(e.dataTransfer.files?.[0]) }}
            onClick={() => inputRef.current?.click()}
        >
            <input ref={inputRef} type="file" accept="image/*" onChange={(e) => handleFile(e.target.files?.[0])} className="hidden" />

            {preview ? (
                <div className="p-6 animate-fade-in">
                    <div className="relative rounded-xl overflow-hidden mx-auto max-w-xs" style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
                        <img src={preview} alt="Preview" className="w-full max-h-44 object-contain bg-black/40" />
                    </div>
                    <div className="mt-3 text-center">
                        <p className="text-sm font-medium text-[var(--text-primary)] truncate max-w-xs mx-auto">{fileInfo?.name}</p>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">{fileInfo?.size} • Click to replace</p>
                    </div>
                </div>
            ) : (
                <div className="py-10 px-8 text-center">
                    <div className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-4 transition-transform duration-400 group-hover:scale-110"
                        style={{ background: 'rgba(91,141,239,0.1)', border: '1px solid rgba(91,141,239,0.15)' }}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                    </div>
                    <p className="text-[var(--text-primary)] font-semibold text-base mb-0.5">{label}</p>
                    <p className="text-sm text-[var(--text-muted)]">{sublabel || <>or <span className="text-[var(--accent-blue)] font-medium">browse files</span></>}</p>
                    <div className="flex items-center justify-center gap-3 mt-4">
                        {['PNG', 'JPG', 'WEBP'].map((f) => (
                            <span key={f} className="badge badge-blue text-[10px] tracking-wider">{f}</span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}

/* ─── Step progress bar ─── */
function StepTracker({ currentStep }) {
    return (
        <div className="flex items-center justify-center gap-0 mb-10 animate-fade-in">
            {STEPS.map((step, idx) => {
                const isActive = step.num === currentStep
                const isCompleted = step.num < currentStep
                return (
                    <div key={step.num} className="flex items-center">
                        <div className="flex flex-col items-center">
                            <div
                                className="w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold mb-2 transition-all duration-500"
                                style={{
                                    background: isCompleted
                                        ? 'var(--gradient-success)'
                                        : isActive
                                            ? 'var(--gradient-primary)'
                                            : 'rgba(15,23,42,0.6)',
                                    border: isCompleted || isActive ? 'none' : '1px solid var(--border-subtle)',
                                    color: isCompleted || isActive ? '#fff' : 'var(--text-muted)',
                                    boxShadow: isActive ? '0 4px 20px rgba(91,141,239,0.3)' : 'none',
                                }}
                            >
                                {isCompleted ? '✓' : step.num}
                            </div>
                            <span className={`text-[10px] font-bold uppercase tracking-[0.1em] transition-colors duration-300 ${isActive ? 'text-[var(--accent-blue)]' : isCompleted ? 'text-[var(--accent-green)]' : 'text-[var(--text-muted)]'
                                }`}>
                                {step.label}
                            </span>
                        </div>
                        {idx < STEPS.length - 1 && (
                            <div className="w-16 h-0.5 mx-3 mb-6 rounded-full transition-all duration-500"
                                style={{ background: step.num < currentStep ? 'var(--accent-green)' : 'var(--border-subtle)' }} />
                        )}
                    </div>
                )
            })}
        </div>
    )
}

/* ─── Loading overlay ─── */
function LoadingOverlay({ steps, currentStep, title }) {
    return (
        <div className="glass-card text-center py-14 animate-pulse-glow">
            <div className="inline-flex items-center gap-3 mb-6">
                <div className="w-6 h-6 border-2 border-[var(--accent-blue)] border-t-transparent rounded-full"
                    style={{ animation: 'spin-slow 0.8s linear infinite' }} />
                <span className="text-lg font-bold text-[var(--accent-blue)]">{title}</span>
            </div>
            <div className="max-w-xs mx-auto space-y-3">
                {steps.map((step, idx) => (
                    <div key={idx} className={`flex items-center gap-3 px-4 py-2 rounded-xl text-sm transition-all duration-500 ${idx === currentStep
                            ? 'bg-[var(--accent-blue)]/10 text-[var(--accent-blue)] font-semibold scale-105'
                            : idx < currentStep ? 'text-[var(--accent-green)] opacity-60' : 'text-[var(--text-muted)] opacity-30'
                        }`}>
                        <span>{idx < currentStep ? '✓' : step.icon}</span>
                        <span>{step.text}</span>
                    </div>
                ))}
            </div>
        </div>
    )
}


/* ═══════════════════════════════════════════
   MAIN WORKFLOW COMPONENT
   ═══════════════════════════════════════════ */
export default function Workflow() {
    // Step 1 state
    const [originalFile, setOriginalFile] = useState(null)
    const [originalPreview, setOriginalPreview] = useState(null)
    const [originalInfo, setOriginalInfo] = useState(null)

    // Step 2 state (sign result)
    const [signResult, setSignResult] = useState(null)
    const [signing, setSigning] = useState(false)
    const [signStep, setSignStep] = useState(0)

    // Step 3 state
    const [verifyFile, setVerifyFile] = useState(null)
    const [verifyPreview, setVerifyPreview] = useState(null)
    const [verifyInfo, setVerifyInfo] = useState(null)

    // Step 4 state (verify result)
    const [verifyResult, setVerifyResult] = useState(null)
    const [verifying, setVerifying] = useState(false)
    const [verifyStep, setVerifyStep] = useState(0)

    const [error, setError] = useState(null)

    // Computed current step
    const currentStep = verifyResult ? 4 : verifyFile ? 3 : signResult ? 3 : originalFile ? 1 : 1

    /* ─── Handle original file select ─── */
    const handleOriginalSelect = (file) => {
        setOriginalFile(file)
        setOriginalInfo({ name: file.name, size: (file.size / 1024).toFixed(1) + ' KB' })
        const reader = new FileReader()
        reader.onload = (e) => setOriginalPreview(e.target.result)
        reader.readAsDataURL(file)
        // Reset downstream
        setSignResult(null)
        setVerifyFile(null)
        setVerifyPreview(null)
        setVerifyInfo(null)
        setVerifyResult(null)
        setError(null)
    }

    /* ─── Step 1 → 2: Sign the image ─── */
    const handleSign = async () => {
        if (!originalFile) return
        setSigning(true)
        setSignStep(0)
        setError(null)

        const interval = setInterval(() => setSignStep((p) => (p + 1) % signSteps.length), 1100)

        try {
            const form = new FormData()
            form.append('file', originalFile)
            const res = await axios.post('/api/sign', form, { headers: { 'Content-Type': 'multipart/form-data' } })
            setSignResult(res.data)
        } catch (err) {
            setError(err.response?.data?.detail || 'Signing failed.')
        } finally {
            clearInterval(interval)
            setSigning(false)
        }
    }

    /* ─── Handle re-upload file select ─── */
    const handleVerifySelect = (file) => {
        setVerifyFile(file)
        setVerifyInfo({ name: file.name, size: (file.size / 1024).toFixed(1) + ' KB' })
        const reader = new FileReader()
        reader.onload = (e) => setVerifyPreview(e.target.result)
        reader.readAsDataURL(file)
        setVerifyResult(null)
        setError(null)
    }

    /* ─── Step 3 → 4: Verify ─── */
    const handleVerify = async () => {
        if (!verifyFile || !signResult) return
        setVerifying(true)
        setVerifyStep(0)
        setError(null)

        const interval = setInterval(() => setVerifyStep((p) => (p + 1) % verifySteps.length), 1000)

        try {
            const form = new FormData()
            form.append('file', verifyFile)
            form.append('signature_id', signResult.signature_id)
            const res = await axios.post('/api/verify', form)
            setVerifyResult(res.data)
        } catch (err) {
            setError(err.response?.data?.detail || 'Verification failed.')
        } finally {
            clearInterval(interval)
            setVerifying(false)
        }
    }

    /* ─── Reset everything ─── */
    const handleReset = () => {
        setOriginalFile(null); setOriginalPreview(null); setOriginalInfo(null)
        setSignResult(null); setSigning(false)
        setVerifyFile(null); setVerifyPreview(null); setVerifyInfo(null)
        setVerifyResult(null); setVerifying(false)
        setError(null)
    }

    return (
        <div className="space-y-8 animate-fade-in">
            {/* Header */}
            <div className="text-center mb-2">
                <h2 className="text-3xl font-extrabold tracking-tight"
                    style={{
                        background: 'linear-gradient(135deg, #e8edf5 0%, #5b8def 50%, #22d3ee 100%)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                    }}>
                    Brand Asset Authenticity Monitor
                </h2>
                <p className="text-sm text-[var(--text-muted)] mt-2 max-w-lg mx-auto">
                    Sign your images with an invisible watermark, then verify their integrity at any time
                </p>
            </div>

            {/* Step Tracker */}
            <StepTracker currentStep={currentStep} />

            {/* Error Banner */}
            {error && (
                <div className="glass-card text-center py-6 animate-fade-in" style={{ borderColor: 'rgba(248,113,113,0.3)', background: 'rgba(248,113,113,0.04)' }}>
                    <p className="text-[var(--accent-red)] font-semibold">❌ {error}</p>
                </div>
            )}

            {/* ═══ STEP 1: Upload Original Image ═══ */}
            {!signResult && !signing && (
                <div className="animate-fade-in space-y-6">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold"
                            style={{ background: 'var(--gradient-primary)', boxShadow: '0 4px 16px rgba(91,141,239,0.3)' }}>
                            1
                        </div>
                        <h3 className="text-lg font-bold text-[var(--text-primary)]">Upload Your Image</h3>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-2">
                            <UploadZone
                                onFileSelect={handleOriginalSelect}
                                label="Drop your image here"
                                preview={originalPreview}
                                fileInfo={originalInfo}
                            />
                        </div>
                        <div className="flex flex-col justify-center">
                            <button onClick={handleSign} disabled={!originalFile} className="btn-primary w-full py-4 text-base">
                                ✍️ Sign & Protect
                            </button>
                            {originalFile && (
                                <p className="text-xs text-[var(--text-muted)] text-center mt-3">
                                    Ready to sign <span className="text-[var(--accent-cyan)] font-medium">{originalFile.name}</span>
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Signing loading */}
            {signing && <LoadingOverlay steps={signSteps} currentStep={signStep} title="Signing your image" />}

            {/* ═══ STEP 2: Sign Result + Download ═══ */}
            {signResult && !verifyResult && !verifying && (
                <div className="space-y-6 animate-slide-up">
                    {/* Success banner */}
                    <div className="relative overflow-hidden rounded-2xl p-6"
                        style={{
                            background: 'linear-gradient(135deg, rgba(52,211,153,0.1), rgba(34,211,238,0.06))',
                            border: '1px solid rgba(52,211,153,0.25)',
                            boxShadow: '0 8px 40px rgba(52,211,153,0.08)',
                        }}>
                        <div className="flex items-center gap-5">
                            <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                                style={{ background: 'rgba(52,211,153,0.12)', border: '1px solid rgba(52,211,153,0.2)' }}>
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#34d399" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                                </svg>
                            </div>
                            <div className="flex-1">
                                <h3 className="text-xl font-extrabold text-[var(--accent-green)]">Image Signed Successfully!</h3>
                                <p className="text-sm text-[var(--text-secondary)] mt-0.5">
                                    Download the signed image below. You can modify it and re-upload to test verification.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Signature ID + Download */}
                    <div className="glass-card">
                        <div className="flex items-center justify-between flex-wrap gap-5">
                            <div>
                                <p className="text-[10px] text-[var(--text-muted)] uppercase tracking-[0.2em] font-bold mb-1.5">Signature ID</p>
                                <p className="text-3xl font-mono font-black text-[var(--accent-cyan)] tracking-[0.15em]">{signResult.signature_id}</p>
                            </div>
                            <button
                                onClick={() => window.open(`/api/download/${signResult.signature_id}`, '_blank')}
                                className="btn-primary text-base px-8 py-3.5"
                            >
                                ⬇️ Download Signed Image
                            </button>
                        </div>
                    </div>

                    {/* Image comparison (original vs signed) */}
                    <div>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: 'rgba(91,141,239,0.1)', border: '1px solid rgba(91,141,239,0.15)' }}>📸</div>
                            <h3 className="text-sm font-bold text-[var(--text-primary)] uppercase tracking-wide">Signing Result</h3>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            {[
                                { src: signResult.original_image, label: 'Original', icon: '🖼️', accent: 'var(--accent-blue)' },
                                { src: signResult.signed_image, label: 'Signed (Watermarked)', icon: '✍️', accent: 'var(--accent-green)' },
                                { src: signResult.heatmap, label: 'Difference', icon: '🔥', accent: 'var(--accent-orange)' },
                            ].map((img, idx) => (
                                <div key={idx} className="group rounded-2xl overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
                                    <div className="relative overflow-hidden" style={{ background: 'rgba(0,0,0,0.3)' }}>
                                        <img src={`data:image/png;base64,${img.src}`} alt={img.label} className="w-full h-44 object-contain transition-transform duration-500 group-hover:scale-105" />
                                        <div className="absolute top-0 left-0 right-0 h-0.5" style={{ background: img.accent, opacity: 0.6 }} />
                                    </div>
                                    <div className="px-4 py-3 flex items-center gap-2.5">
                                        <span className="text-sm">{img.icon}</span>
                                        <p className="text-[11px] font-bold text-[var(--text-muted)] uppercase tracking-[0.12em]">{img.label}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Metrics */}
                    <div className="grid grid-cols-2 gap-4">
                        <div className="glass-card" style={{ background: 'rgba(91,141,239,0.04)', borderColor: 'rgba(91,141,239,0.12)' }}>
                            <p className="text-[10px] uppercase tracking-[0.15em] font-bold text-[var(--text-muted)] mb-1">PSNR</p>
                            <p className="text-3xl font-black tabular-nums text-[var(--accent-blue)]">{signResult.psnr} <span className="text-sm font-semibold text-[var(--text-muted)]">dB</span></p>
                        </div>
                        <div className="glass-card" style={{ background: 'rgba(167,139,250,0.04)', borderColor: 'rgba(167,139,250,0.12)' }}>
                            <p className="text-[10px] uppercase tracking-[0.15em] font-bold text-[var(--text-muted)] mb-1">SSIM</p>
                            <p className="text-3xl font-black tabular-nums text-[var(--accent-purple)]">{signResult.ssim}</p>
                        </div>
                    </div>

                    {/* Divider + Step 3 heading */}
                    <div className="pt-4" style={{ borderTop: '1px solid var(--border-subtle)' }}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-8 h-8 rounded-xl flex items-center justify-center text-sm font-bold"
                                style={{ background: 'var(--gradient-primary)', boxShadow: '0 4px 16px rgba(91,141,239,0.3)' }}>
                                3
                            </div>
                            <h3 className="text-lg font-bold text-[var(--text-primary)]">Re-upload to Verify</h3>
                        </div>
                        <p className="text-sm text-[var(--text-muted)] mb-5 ml-11">
                            Download the signed image, modify it however you like, then upload the altered version here.
                        </p>

                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                            <div className="lg:col-span-2">
                                <UploadZone
                                    onFileSelect={handleVerifySelect}
                                    label="Drop your modified image here"
                                    sublabel={<>Upload the (possibly altered) signed image</>}
                                    preview={verifyPreview}
                                    fileInfo={verifyInfo}
                                />
                            </div>
                            <div className="flex flex-col justify-center">
                                <button onClick={handleVerify} disabled={!verifyFile} className="btn-primary w-full py-4 text-base">
                                    🔍 Verify Authenticity
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Verifying loading */}
            {verifying && <LoadingOverlay steps={verifySteps} currentStep={verifyStep} title="Verifying integrity" />}

            {/* ═══ STEP 4: Verification Result ═══ */}
            {verifyResult && (
                <div className="space-y-6 animate-slide-up">
                    {/* Decision Banner */}
                    <DecisionBanner decision={verifyResult.final_decision} confidence={verifyResult.confidence} />

                    {/* Hash Match Indicator */}
                    <div className="glass-card flex items-center gap-5"
                        style={{
                            background: verifyResult.hash_match
                                ? 'linear-gradient(135deg, rgba(52,211,153,0.06), rgba(34,211,238,0.03))'
                                : 'linear-gradient(135deg, rgba(248,113,113,0.06), rgba(251,113,133,0.03))',
                            borderColor: verifyResult.hash_match ? 'rgba(52,211,153,0.2)' : 'rgba(248,113,113,0.2)',
                        }}>
                        <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-2xl"
                            style={{
                                background: verifyResult.hash_match ? 'rgba(52,211,153,0.1)' : 'rgba(248,113,113,0.1)',
                                border: `1px solid ${verifyResult.hash_match ? 'rgba(52,211,153,0.2)' : 'rgba(248,113,113,0.2)'}`,
                            }}>
                            {verifyResult.hash_match ? '🔒' : '🔓'}
                        </div>
                        <div>
                            <p className={`font-extrabold text-lg ${verifyResult.hash_match ? 'text-[var(--accent-green)]' : 'text-[var(--accent-red)]'}`}>
                                Signature {verifyResult.hash_match ? 'INTACT' : 'BROKEN'}
                            </p>
                            <p className="text-sm text-[var(--text-secondary)] leading-relaxed mt-0.5">
                                {verifyResult.hash_match
                                    ? 'Every pixel matches the stored reference. The image has not been modified.'
                                    : 'The pixel-level hash does not match. This image has been modified since signing.'}
                            </p>
                        </div>
                    </div>

                    {/* Metric cards + confidence */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        <ResultCard title="Signature Check" icon="🔐" accent={verifyResult.hash_match ? 'green' : 'red'}>
                            <MetricRow label="Status" value={verifyResult.watermark_status} highlight={verifyResult.hash_match ? 'good' : 'bad'} />
                            <MetricRow label="PSNR" value={verifyResult.psnr} unit="dB" highlight={verifyResult.psnr >= 25 ? 'good' : 'bad'} />
                            <MetricRow label="SSIM" value={verifyResult.ssim} highlight={verifyResult.ssim >= 0.85 ? 'good' : 'bad'} />
                        </ResultCard>
                        <ResultCard title="Deepfake Detection" icon="🧠" accent="purple">
                            <MetricRow label="Probability" value={`${(verifyResult.deepfake_probability * 100).toFixed(1)}%`}
                                highlight={verifyResult.deepfake_probability > 0.7 ? 'bad' : verifyResult.deepfake_probability > 0.4 ? 'warn' : 'good'} />
                            <MetricRow label="Assessment"
                                value={verifyResult.deepfake_probability > 0.7 ? 'High Risk' : verifyResult.deepfake_probability > 0.4 ? 'Moderate' : 'Low Risk'}
                                highlight={verifyResult.deepfake_probability > 0.7 ? 'bad' : verifyResult.deepfake_probability > 0.4 ? 'warn' : 'good'} />
                        </ResultCard>
                        <ResultCard title="Anomaly Detection" icon="📡" accent="yellow">
                            <MetricRow label="Score" value={verifyResult.anomaly_score?.toFixed(4)} highlight={verifyResult.anomaly_score > 0.15 ? 'bad' : 'good'} />
                            <MetricRow label="Status" value={verifyResult.anomaly_score > 0.15 ? 'Anomaly' : 'Normal'} highlight={verifyResult.anomaly_score > 0.15 ? 'bad' : 'good'} />
                        </ResultCard>
                        <ConfidenceMeter value={verifyResult.confidence} />
                    </div>

                    {/* Image Comparison */}
                    <ImageComparison
                        original={verifyResult.original_image}
                        watermarked={verifyResult.signed_image}
                        uploaded={verifyResult.uploaded_image}
                        heatmap={verifyResult.heatmap}
                    />

                    {/* Try again */}
                    <div className="text-center pt-4">
                        <button onClick={handleReset} className="px-8 py-3 rounded-xl text-sm font-semibold transition-all duration-300 hover:scale-105"
                            style={{ background: 'rgba(91,141,239,0.1)', border: '1px solid rgba(91,141,239,0.2)', color: 'var(--accent-blue)' }}>
                            ↻ Start Over with a New Image
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
