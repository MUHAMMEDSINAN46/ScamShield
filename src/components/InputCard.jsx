import { useRef, useState } from 'react'
import { AlertCircle, Image as ImageIcon, MessageSquareText, SearchCheck, Trash2, Upload, X } from 'lucide-react'
import { SAMPLE_SCAMS } from '../utils/sampleScams'

const MAX_TEXT_LENGTH = 5000
const MAX_IMAGE_BYTES = 4 * 1024 * 1024
const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']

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
  onImageSelect,
  onImageRemove,
  onSubmit,
  isLoading = false,
}) {
  const fileInputRef = useRef(null)
  const [isDragging, setIsDragging] = useState(false)
  const [fileError, setFileError] = useState('')

  const canSubmit = !isLoading && (text.trim().length > 0 || Boolean(imageFile))

  function validateAndSetFile(file) {
    if (!file || isLoading) return

    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      setFileError('Unsupported file type. Please upload a JPEG, PNG, or WebP screenshot.')
      return
    }

    if (file.size > MAX_IMAGE_BYTES) {
      setFileError('Image is too large. Please upload a screenshot under 4 MB.')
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
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
      <div
        role="tablist"
        aria-label="Input method"
        className="grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1.5"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'text'}
          disabled={isLoading}
          onClick={() => onTabChange('text')}
          className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:text-base ${
            activeTab === 'text'
              ? 'bg-white text-indigo-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <MessageSquareText className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
          <span>Paste Message</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'image'}
          disabled={isLoading}
          onClick={() => onTabChange('image')}
          className={`flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg px-3 py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 sm:text-base ${
            activeTab === 'image'
              ? 'bg-white text-indigo-700 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ImageIcon className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" aria-hidden="true" />
          <span>Upload Screenshot</span>
        </button>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold tracking-wide text-slate-500 uppercase">
          Try a sample:
        </span>
        {SAMPLE_SCAMS.map((sample) => (
          <button
            key={sample.id}
            type="button"
            disabled={isLoading}
            onClick={() => handleSampleClick(sample.text)}
            className="cursor-pointer rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-50 sm:text-sm"
          >
            {sample.label}
          </button>
        ))}
      </div>

      <div className="mt-5">
        {activeTab === 'text' ? (
          <div>
            <label htmlFor="scam-message-input" className="sr-only">
              Suspicious message or link
            </label>
            <textarea
              id="scam-message-input"
              rows={6}
              maxLength={MAX_TEXT_LENGTH}
              disabled={isLoading}
              value={text}
              onChange={(e) => onTextChange(e.target.value)}
              placeholder="Paste the SMS, WhatsApp message, or link here..."
              className="w-full resize-y rounded-xl border border-slate-300 bg-slate-50/50 p-4 text-base leading-relaxed text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:ring-2 focus:ring-indigo-600/20 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 sm:text-lg"
            />

            <div className="mt-3 flex items-center justify-between gap-4">
              <span className="text-sm font-medium text-slate-500">
                {text.length} / {MAX_TEXT_LENGTH}
              </span>

              <button
                type="button"
                onClick={() => onTextChange('')}
                disabled={isLoading || text.length === 0}
                className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
          </div>
        ) : (
          <div>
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
                className={`flex w-full cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-12 text-center transition disabled:cursor-not-allowed disabled:opacity-60 ${
                  isDragging
                    ? 'border-indigo-600 bg-indigo-50/70'
                    : 'border-slate-300 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/30'
                }`}
              >
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                  <Upload className="h-6 w-6" aria-hidden="true" />
                </div>
                <p className="text-base font-semibold text-slate-900 sm:text-lg">
                  Drop a screenshot here, or click to browse
                </p>
                <p className="mt-1.5 text-sm text-slate-500">
                  Supports JPEG, PNG, or WebP up to 4 MB
                </p>
              </button>
            ) : (
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 items-center gap-4">
                    {imagePreview && (
                      <img
                        src={imagePreview}
                        alt="Selected screenshot preview"
                        className="h-20 w-20 shrink-0 rounded-lg border border-slate-200 bg-white object-cover"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="truncate text-base font-semibold text-slate-900">
                        {imageFile.name}
                      </p>
                      <p className="mt-0.5 text-sm text-slate-500">
                        {formatFileSize(imageFile.size)}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isLoading}
                    onClick={handleRemoveImage}
                    className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 transition hover:border-red-300 hover:bg-red-50 hover:text-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>
            )}

            {fileError && (
              <div
                role="alert"
                className="mt-3 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-red-700"
              >
                <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{fileError}</span>
              </div>
            )}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={!canSubmit}
        className="mt-6 flex min-h-13 w-full cursor-pointer items-center justify-center gap-2.5 rounded-xl bg-indigo-600 px-6 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:ring-4 focus:ring-indigo-600/25 focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500 disabled:shadow-none sm:text-lg"
      >
        <SearchCheck className="h-5 w-5" aria-hidden="true" />
        <span>{isLoading ? 'Checking...' : 'Check for Scam'}</span>
      </button>
    </section>
  )
}
