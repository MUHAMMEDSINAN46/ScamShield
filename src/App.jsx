import { useEffect, useRef, useState } from 'react'
import { AlertCircle, X } from 'lucide-react'
import Header from './components/Header'
import InfoSections from './components/InfoSections'
import InputCard from './components/InputCard'
import ScanningState from './components/ScanningState'
import VerdictDashboard from './components/VerdictDashboard'
import { analyzeMessage } from './utils/analyzeMessage'
import { optimizeImageFile } from './utils/optimizeImage'

function App() {
  const [activeTab, setActiveTab] = useState('text')
  const [text, setText] = useState('')
  const [imageFile, setImageFile] = useState(null)
  const [preparedImage, setPreparedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [isProcessingImage, setIsProcessingImage] = useState(false)
  const [imageProcessError, setImageProcessError] = useState('')
  const [language, setLanguage] = useState('English')
  const [resultLanguage, setResultLanguage] = useState('English')
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  const inputRef = useRef(null)
  const dashboardRef = useRef(null)
  const inFlightRef = useRef(false)
  const abortControllerRef = useRef(null)
  const imageProcessIdRef = useRef(0)

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort()
    }
  }, [])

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

  async function handleImageSelect(file) {
    const processId = ++imageProcessIdRef.current
    setImageProcessError('')
    setIsProcessingImage(true)

    try {
      const optimized = await optimizeImageFile(file)
      if (processId !== imageProcessIdRef.current) {
        return
      }

      if (imagePreview) {
        URL.revokeObjectURL(imagePreview)
      }

      setImageFile({
        name: file.name,
        size: optimized.optimizedSize,
        originalSize: optimized.originalSize,
        wasCompressed: optimized.wasCompressed,
      })
      setPreparedImage({
        imageBase64: optimized.imageBase64,
        mimeType: optimized.mimeType,
      })
      setImagePreview(URL.createObjectURL(optimized.blob))
    } catch (err) {
      if (processId !== imageProcessIdRef.current) {
        return
      }
      setImageProcessError(
        err?.message || 'Unable to process the selected image. Please try another screenshot.',
      )
    } finally {
      if (processId === imageProcessIdRef.current) {
        setIsProcessingImage(false)
      }
    }
  }

  function handleImageRemove() {
    imageProcessIdRef.current += 1
    setIsProcessingImage(false)
    setImageProcessError('')
    if (imagePreview) {
      URL.revokeObjectURL(imagePreview)
    }
    setImageFile(null)
    setPreparedImage(null)
    setImagePreview(null)
  }

  function handleReset() {
    setResult(null)
    setError('')
    inputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  async function handleAnalyze() {
    if (inFlightRef.current || isLoading || isProcessingImage) return

    const isTextMode = activeTab === 'text'
    const trimmedText = isTextMode ? text.trim() : ''
    const selectedImage = !isTextMode ? preparedImage : null

    if (!trimmedText && !selectedImage) return

    inFlightRef.current = true
    const requestLanguage = language
    const controller = new AbortController()
    abortControllerRef.current = controller

    setIsLoading(true)
    setError('')
    setResult(null)

    try {
      const data = await analyzeMessage({
        text: trimmedText,
        imageBase64: selectedImage?.imageBase64 || '',
        mimeType: selectedImage?.mimeType || '',
        language: requestLanguage,
        signal: controller.signal,
      })

      setResultLanguage(requestLanguage)
      setResult(data)
    } catch (err) {
      if (err?.name === 'AbortError') return
      if (import.meta.env.DEV) {
        console.error('[ScamShield] Analysis failed:', err)
      }
      setError(err.message || 'Unable to complete analysis right now. Please try again.')
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null
      }
      inFlightRef.current = false
      setIsLoading(false)
    }
  }

  const showResultZone = Boolean(error) || isLoading || Boolean(result)

  return (
    <div className="min-h-screen bg-white text-[#0f172a] flex flex-col">
      <Header language={language} onLanguageChange={setLanguage} isLoading={isLoading} />

      <main className="flex-1">
        <div ref={inputRef}>
          <InputCard
            activeTab={activeTab}
            onTabChange={setActiveTab}
            text={text}
            onTextChange={setText}
            imageFile={imageFile}
            imagePreview={imagePreview}
            isProcessingImage={isProcessingImage}
            imageProcessError={imageProcessError}
            onImageSelect={handleImageSelect}
            onImageRemove={handleImageRemove}
            onSubmit={handleAnalyze}
            isLoading={isLoading}
            language={language}
          />
        </div>

        {showResultZone && (
          <div className="bg-[#f8fafc] pb-12">
            <div className="relative z-10 mx-auto -mt-8 max-w-4xl px-4">
              {error && (
                <div
                  role="alert"
                  className="mb-6 flex items-start justify-between gap-3 rounded-2xl border border-red-200 bg-white p-4 text-[#dc2626] shadow-lg"
                >
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                    <p className="text-sm font-medium sm:text-base">{error}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setError('')}
                    aria-label="Dismiss error"
                    className="cursor-pointer rounded-full p-1 text-[#dc2626] transition hover:bg-red-50"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              )}

              {isLoading && <ScanningState language={language} />}

              {!isLoading && result && (
                <div ref={dashboardRef}>
                  <VerdictDashboard
                    result={result}
                    resultLanguage={resultLanguage}
                    uiLanguage={language}
                    onReset={handleReset}
                  />
                </div>
              )}
            </div>
          </div>
        )}

        <InfoSections />
      </main>
    </div>
  )
}

export default App
