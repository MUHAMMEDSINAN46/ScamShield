import { useRef, useState } from 'react'
import {
  AlertCircle,
  Image as ImageIcon,
  Loader2,
  Lock,
  MessageSquareWarning,
  SearchCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react'
import { SAMPLE_SCAMS } from '../utils/sampleScams'
import { ALLOWED_IMAGE_MIME_TYPES, MAX_RAW_IMAGE_BYTES } from '../utils/optimizeImage'
import { getUiCopy } from '../utils/uiTranslations'
import ScrollReveal from './ScrollReveal'

const MAX_TEXT_LENGTH = 5000

function formatFileSize(bytes) {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`
}

export default function InputCard({
  activeTab,
  onTabChange,
  text,
  onTextChange,
  imageFile,
  imagePreview,
  isProcessingImage = false,
  imageProcessError = '',
  onImageSelect,
  onImageRemove,
  onSubmit,
  isLoading = false,
  language = 'English',
}) {
  const t = getUiCopy(language)
  const fileInputRef = useRef(null)
  const heroRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [fileError, setFileError] = useState('')
  const [spotlightActive, setSpotlightActive] = useState(false)

  const canSubmit =
    !isLoading &&
    !isProcessingImage &&
    (activeTab === 'text' ? text.trim().length > 0 : Boolean(imageFile))
  const activeFileError = fileError || imageProcessError

  function handleHeroMouseMove(e) {
    const heroEl = heroRef.current
    if (!heroEl) return
    const rect = heroEl.getBoundingClientRect()
    heroEl.style.setProperty('--x', `${e.clientX - rect.left}px`)
    heroEl.style.setProperty('--y', `${e.clientY - rect.top}px`)
    if (!spotlightActive) {
      setSpotlightActive(true)
    }
  }

  function handleHeroMouseLeave() {
    setSpotlightActive(false)
  }

  function validateAndSetFile(file) {
    if (!file || isLoading) return

    if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
      setFileError('Unsupported file type. Please upload a JPEG, PNG, or WebP screenshot.')
      return
    }

    if (file.size > MAX_RAW_IMAGE_BYTES) {
      setFileError('Image is too large. Please select a screenshot under 10 MB.')
      return
    }

    setFileError('')
    onImageSelect(file)
  }

  function handleFileChange(e) {
    const file = e.target.files?.[0]
    validateAndSetFile(file)
    e.target.value = ''
  }

  function handleDrop(e) {
    e.preventDefault()
    setIsDragging(false)
    if (isLoading) return
    const file = e.dataTransfer.files?.[0]
    validateAndSetFile(file)
  }

  function handleDragOver(e) {
    e.preventDefault()
    if (!isLoading) {
      setIsDragging(true)
    }
  }

  function handleDragLeave(e) {
    e.preventDefault()
    setIsDragging(false)
  }

  function handleRemoveImage() {
    if (isLoading) return
    setFileError('')
    onImageRemove()
  }

  function handleSampleClick(sampleText) {
    if (isLoading) return
    setFileError('')
    onImageRemove()
    onTabChange('text')
    onTextChange(sampleText)
  }

  return (
    <section
      ref={heroRef}
      onMouseMove={handleHeroMouseMove}
      onMouseLeave={handleHeroMouseLeave}
      className="relative overflow-hidden bg-gradient-to-b from-[#081226] via-[#0B1733] to-[#0F1D3A] px-4 pt-10 pb-20 text-white sm:px-6 sm:pt-14 sm:pb-24"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 h-80 w-[640px] -translate-x-1/2 rounded-full bg-[#2563EB]/20 blur-3xl"
      />

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 hidden transition-opacity duration-300 ease-out md:block ${
          spotlightActive ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(600px circle at var(--x, 50%) var(--y, 35%), rgba(6, 182, 212, 0.14), rgba(37, 99, 235, 0.08) 35%, transparent 60%)',
        }}
      />

      <div className="relative mx-auto max-w-3xl text-center">
        <ScrollReveal direction="up" delay={0}>
          <div
            role="tablist"
            aria-label="Check mode"
            className="inline-flex max-w-full flex-wrap justify-center rounded-full bg-white/10 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'text'}
              disabled={isLoading}
              onClick={() => onTabChange('text')}
              className={`min-h-11 cursor-pointer rounded-full px-3.5 py-2 text-xs font-semibold transition-[background-color,color,box-shadow] duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-60 sm:px-5 sm:text-sm ${
                activeTab === 'text'
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-[#CBD5E1] hover:bg-white/10 hover:text-white'
              }`}
            >
              {t.tabMessage}
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'image'}
              disabled={isLoading}
              onClick={() => onTabChange('image')}
              className={`min-h-11 cursor-pointer rounded-full px-3.5 py-2 text-xs font-semibold transition-[background-color,color,box-shadow] duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-60 sm:px-5 sm:text-sm ${
                activeTab === 'image'
                  ? 'bg-[#2563EB] text-white shadow-sm'
                  : 'text-[#CBD5E1] hover:bg-white/10 hover:text-white'
              }`}
            >
              {t.tabScreenshot}
            </button>
          </div>

          <p className="mt-6 text-xs font-semibold tracking-wider text-[#22D3EE] uppercase">
            AI Scam &amp; Phishing Protection
          </p>

          <h1 className="mt-2 text-[clamp(1.875rem,5vw,3rem)] font-extrabold tracking-tight text-white">
            {t.heroTitle}
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-base text-[#CBD5E1] sm:text-lg">
            Got a suspicious SMS, WhatsApp forward, or payment screenshot? Check it for phishing,
            UPI traps, and scams before you tap.
          </p>
        </ScrollReveal>

        <ScrollReveal direction="up" delay={100}>
          <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 text-left text-[#0F172A] shadow-2xl sm:p-6">
            {activeTab === 'text' ? (
              <div>
                <div className="mb-2.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="scam-message-input"
                    className="flex items-center gap-2 text-sm font-semibold text-[#0F172A]"
                  >
                    <MessageSquareWarning className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                    <span>{t.pasteLabel}</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => onTextChange('')}
                    disabled={isLoading || text.length === 0}
                    className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#475569] transition-colors duration-200 hover:bg-slate-100 hover:text-[#0F172A] disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{t.clear}</span>
                  </button>
                </div>

                <textarea
                  id="scam-message-input"
                  rows={4}
                  maxLength={MAX_TEXT_LENGTH}
                  disabled={isLoading}
                  value={text}
                  onChange={(e) => onTextChange(e.target.value)}
                  placeholder="Paste the SMS, WhatsApp message, or payment link here..."
                  className="w-full resize-y rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-base leading-relaxed text-[#0F172A] placeholder:text-slate-400 transition-colors duration-200 ease-out hover:border-[#2563EB]/50 focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB] focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                />

                <div className="mt-1.5 flex justify-end">
                  <span className="text-xs font-medium text-[#475569]">
                    {text.length} / {MAX_TEXT_LENGTH}
                  </span>
                </div>
              </div>
            ) : (
              <div>
                <div className="mb-2.5 flex items-center gap-2 text-sm font-semibold text-[#0F172A]">
                  <ImageIcon className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
                  <span>{t.uploadLabel}</span>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  disabled={isLoading}
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleFileChange}
                  className="sr-only"
                  aria-label="Upload screenshot"
                />

                {!imageFile ? (
                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={() => fileInputRef.current?.click()}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    className={`group flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition-all duration-200 ease-out disabled:cursor-not-allowed disabled:opacity-60 ${
                      isDragging
                        ? 'border-[#2563EB] bg-[#EFF6FF]'
                        : 'border-[#93C5FD] bg-[#EFF6FF] hover:border-[#2563EB] hover:bg-[#DBEAFE]/60'
                    }`}
                  >
                    <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[#BFDBFE] bg-white text-[#2563EB] transition-transform duration-200 ease-out group-hover:-translate-y-1">
                      <Upload className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <p className="text-sm font-semibold text-[#0F172A] sm:text-base">
                      Drop a screenshot here, or click to browse
                    </p>
                    <p className="mt-1 text-xs text-[#475569]">
                      Supports JPEG, PNG, or WebP (auto-optimized for fast analysis)
                    </p>
                  </button>
                ) : (
                  <div className="animate-panel-enter rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-4">
                        {imagePreview && (
                          <img
                            src={imagePreview}
                            alt="Selected screenshot preview"
                            className="h-16 w-16 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                          />
                        )}
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-[#0F172A]">
                            {imageFile.name}
                          </p>
                          <p className="mt-0.5 text-xs text-[#475569]">
                            {formatFileSize(imageFile.size)}
                            {imageFile.wasCompressed && imageFile.originalSize
                              ? ` (optimized from ${formatFileSize(imageFile.originalSize)})`
                              : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <button
                          type="button"
                          disabled={isLoading || isProcessingImage}
                          onClick={() => fileInputRef.current?.click()}
                          className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#BFDBFE] bg-white px-4 py-2 text-xs font-semibold text-[#1E40AF] transition-[transform,border-color,background-color] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#2563EB] hover:bg-[#EFF6FF] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-initial"
                        >
                          <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Replace</span>
                        </button>

                        <button
                          type="button"
                          disabled={isLoading}
                          onClick={handleRemoveImage}
                          className="inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition-[transform,border-color,background-color,color] duration-200 ease-out hover:-translate-y-0.5 hover:border-red-200 hover:bg-red-50 hover:text-red-600 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 sm:flex-initial"
                        >
                          <X className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {isProcessingImage && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mt-3 flex items-center gap-2 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-2.5 text-xs font-medium text-[#1E40AF] sm:text-sm"
                  >
                    <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                    <span>Optimizing screenshot for analysis...</span>
                  </div>
                )}

                {activeFileError && (
                  <div
                    role="alert"
                    className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#DC2626] sm:text-sm"
                  >
                    <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{activeFileError}</span>
                  </div>
                )}
              </div>
            )}

            <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-between">
              <button
                type="button"
                onClick={onSubmit}
                disabled={!canSubmit}
                className="btn-sheen inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#2563EB] px-8 py-3.5 text-base font-semibold text-white shadow-sm transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#1D4ED8] hover:shadow-[0_10px_25px_-5px_rgba(37,99,235,0.45)] focus:ring-4 focus:ring-[#2563EB]/30 focus:outline-none active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:hover:translate-y-0 disabled:hover:shadow-none sm:w-auto"
              >
                <SearchCheck className="h-5 w-5" aria-hidden="true" />
                <span>{isLoading ? t.checking : t.checkNow}</span>
              </button>

              <p className="flex items-center gap-1.5 text-xs font-medium text-[#475569]">
                <Lock className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
                <span>Secure and anonymous check • Nothing is stored</span>
              </p>
            </div>

            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[#475569]">{t.trySample}</span>
                {SAMPLE_SCAMS.map((sample) => (
                  <button
                    key={sample.id}
                    type="button"
                    disabled={isLoading}
                    onClick={() => handleSampleClick(sample.text)}
                    className="min-h-10 cursor-pointer rounded-full border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-1.5 text-xs font-medium text-[#1E40AF] transition-[transform,border-color,background-color,color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#2563EB] hover:bg-[#2563EB] hover:text-white hover:shadow-sm active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {sample.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  )
}
