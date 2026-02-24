import { useState, useRef } from 'react'

export default function UploadBox({ onFileSelect, disabled }) {
    const [dragActive, setDragActive] = useState(false)
    const [preview, setPreview] = useState(null)
    const [fileName, setFileName] = useState('')
    const [fileSize, setFileSize] = useState('')
    const inputRef = useRef(null)

    const handleFile = (file) => {
        if (!file) return
        setFileName(file.name)
        setFileSize((file.size / 1024).toFixed(1) + ' KB')
        const reader = new FileReader()
        reader.onload = (e) => setPreview(e.target.result)
        reader.readAsDataURL(file)
        onFileSelect(file)
    }

    const handleDrag = (e) => {
        e.preventDefault()
        e.stopPropagation()
        if (e.type === 'dragenter' || e.type === 'dragover') setDragActive(true)
        else if (e.type === 'dragleave') setDragActive(false)
    }

    const handleDrop = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setDragActive(false)
        if (e.dataTransfer.files?.[0]) handleFile(e.dataTransfer.files[0])
    }

    const handleChange = (e) => {
        if (e.target.files?.[0]) handleFile(e.target.files[0])
    }

    return (
        <div
            className={`relative rounded-2xl transition-all duration-400 cursor-pointer group ${disabled ? 'opacity-40 pointer-events-none' : ''}`}
            style={{
                border: dragActive
                    ? '2px solid var(--accent-blue)'
                    : '2px dashed rgba(91, 141, 239, 0.2)',
                background: dragActive
                    ? 'rgba(91, 141, 239, 0.06)'
                    : 'rgba(15, 23, 42, 0.4)',
                backdropFilter: 'blur(12px)',
                transition: 'all 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
            }}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => inputRef.current?.click()}
        >
            <input
                ref={inputRef}
                type="file"
                accept="image/*"
                onChange={handleChange}
                className="hidden"
            />

            {preview ? (
                <div className="p-6 animate-fade-in">
                    <div className="relative rounded-xl overflow-hidden mx-auto max-w-sm"
                        style={{ boxShadow: '0 8px 32px rgba(0,0,0,0.4)' }}>
                        <img
                            src={preview}
                            alt="Preview"
                            className="w-full max-h-52 object-contain bg-black/40"
                        />
                        {/* Gradient overlay bottom */}
                        <div className="absolute bottom-0 left-0 right-0 h-12"
                            style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.6))' }} />
                    </div>
                    <div className="mt-4 text-center">
                        <p className="text-sm font-medium text-[var(--text-primary)] truncate max-w-xs mx-auto">
                            {fileName}
                        </p>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">{fileSize} • Click to replace</p>
                    </div>
                </div>
            ) : (
                <div className="py-12 px-8 text-center">
                    <div className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center mb-5 transition-all duration-400 group-hover:scale-110"
                        style={{
                            background: 'linear-gradient(135deg, rgba(91, 141, 239, 0.12), rgba(34, 211, 238, 0.08))',
                            border: '1px solid rgba(91, 141, 239, 0.15)',
                        }}>
                        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                            <polyline points="17 8 12 3 7 8" />
                            <line x1="12" y1="3" x2="12" y2="15" />
                        </svg>
                    </div>
                    <p className="text-[var(--text-primary)] font-semibold text-base mb-1">
                        Drop your image here
                    </p>
                    <p className="text-sm text-[var(--text-muted)]">
                        or <span className="text-[var(--accent-blue)] font-medium cursor-pointer hover:underline">browse files</span>
                    </p>
                    <div className="flex items-center justify-center gap-3 mt-5">
                        {['PNG', 'JPG', 'WEBP'].map((fmt) => (
                            <span key={fmt} className="badge badge-blue text-[10px] tracking-wider">{fmt}</span>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
