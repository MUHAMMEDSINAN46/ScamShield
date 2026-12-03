import { useEffect, useRef, useState } from 'react'
import { AlertCircle, X } from 'lucide-react'
import Header from './components/Header'
import InputCard from './components/InputCard'
import ScanningState from './components/ScanningState'
import VerdictDashboard from './components/VerdictDashboard'
import { analyzeMessage } from './utils/analyzeMessage'
import { fileToBase64 } from './utils/fileToBase64'

function App() {
  const [activeTab, setActiveTab] = useState('text')
  const [text, setText] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [language, setLanguage] = useState('English')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const inputRef = useRef(null)
  const dashboardRef = useRef(null)

  useEffect(() => {
    return () => {
      if (imagePreview) {
        URL.revokeObjectURL(imagePreview)
      }
    }
  }, [imagePreview])

  useEffect(() => {
    if (result && !isLoading) {
      dashboardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }, [result, isLoading])

  function handleImageSelect(file) {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
    }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  function handleImageRemove() {
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
    }
    setImageFile(null)
    setImagePreview(null)
  }

  function handleReset() {
    setResult(null)
    setError('')
    inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function handleAnalyze() {
    if (isLoading) return
    if (!text.trim() && !imageFile) return

    setIsLoading(true)
    setError('')
    setResult(null)

    try {
      let imageBase64 = ''
      let mimeType = ''

      if (imageFile) {
        const converted = await fileToBase64(imageFile)
        imageBase64 = converted.imageBase64
        mimeType = converted.mimeType
      }

      const data = await analyzeMessage({
        text: text.trim(),
        imageBase64,
        mimeType,
        language,
      })

      setResult(data)
    } catch (err) {
      setError(err.message || 'Unable to complete analysis right now. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <Header language={language} onLanguageChange={setLanguage} />

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-8 sm:px-6 sm:py-12">
        <div ref={inputRef}>
          <InputCard
            activeTab={activeTab}
            onTabChange={setActiveTab}
            text={text}
            onTextChange={setText}
            imageFile={imageFile}
            imagePreview={imagePreview}
            onImageSelect={handleImageSelect}
            onImageRemove={handleImageRemove}
            onSubmit={handleAnalyze}
            isLoading={isLoading}
          />
        </div>

        {error && (
          <div
            role="alert"
            className="mt-6 flex items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800 shadow-xs"
          >
            <div className="flex items-start gap-2.5">
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
              <p className="text-sm font-medium sm:text-base">{error}</p>
            </div>
            <button
              type="button"
              onClick={() => setError('')}
              aria-label="Dismiss error"
              className="cursor-pointer rounded-lg p-1 text-red-600 transition hover:bg-red-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}

        {isLoading && <ScanningState />}

        {!isLoading && result && (
          <div ref={dashboardRef}>
            <VerdictDashboard result={result} language={language} onReset={handleReset} />
          </div>
        )}
      </main>
    </div>
  )
}

export default App
