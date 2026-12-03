import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Flag,
  Link2,
  MessageCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Square,
  Volume2,
} from 'lucide-react'

const SPEECH_LANG_MAP = {
  English: 'en-IN',
  Hindi: 'hi-IN',
  Malayalam: 'ml-IN',
}

const VERDICT_THEMES = {
  Safe: {
    Icon: ShieldCheck,
    cardBorder: 'border-emerald-200',
    headerBg: 'bg-emerald-50/70',
    iconBg: 'bg-emerald-100 text-emerald-700',
    badge: 'border-emerald-300 bg-emerald-100 text-emerald-900',
    scamTypePill: 'border-emerald-200 bg-white text-emerald-800',
    meterFill: 'bg-emerald-500',
    scoreText: 'text-emerald-800',
    flagHighlight: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  },
  Suspicious: {
    Icon: AlertTriangle,
    cardBorder: 'border-amber-200',
    headerBg: 'bg-amber-50/70',
    iconBg: 'bg-amber-100 text-amber-700',
    badge: 'border-amber-300 bg-amber-100 text-amber-900',
    scamTypePill: 'border-amber-200 bg-white text-amber-900',
    meterFill: 'bg-amber-500',
    scoreText: 'text-amber-800',
    flagHighlight: 'border-amber-200 bg-amber-50 text-amber-900',
  },
  'High-Risk': {
    Icon: ShieldAlert,
    cardBorder: 'border-rose-200',
    headerBg: 'bg-rose-50/70',
    iconBg: 'bg-rose-100 text-rose-700',
    badge: 'border-rose-300 bg-rose-100 text-rose-900',
    scamTypePill: 'border-rose-200 bg-white text-rose-900',
    meterFill: 'bg-rose-600',
    scoreText: 'text-rose-800',
    flagHighlight: 'border-rose-200 bg-rose-50 text-rose-900',
  },
}

export default function VerdictDashboard({ result, language = 'English', onReset }) {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [copied, setCopied] = useState(false)
  const copyTimerRef = useRef(null)

  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const theme = VERDICT_THEMES[result.verdict] || VERDICT_THEMES['High-Risk']
  const VerdictIcon = theme.Icon
  const clampedScore = Math.max(0, Math.min(100, Number(result.riskScore) || 0))
  const signals = result.detectedSignals || {}
  const hasShortenedUrls = Array.isArray(signals.shortenedUrls) && signals.shortenedUrls.length > 0
  const hasUpiTriggers = Array.isArray(signals.upiTriggers) && signals.upiTriggers.length > 0
  const hasUrgencyTriggers = Array.isArray(signals.urgencyTriggers) && signals.urgencyTriggers.length > 0
  const hasAnySignal = hasShortenedUrls || hasUpiTriggers || hasUrgencyTriggers
  const redFlags = Array.isArray(result.redFlags)
    ? result.redFlags.filter(
        (flag) =>
          flag &&
          typeof flag === 'object' &&
          typeof flag.phrase === 'string' &&
          flag.phrase.trim() &&
          typeof flag.reason === 'string' &&
          flag.reason.trim(),
      )
    : []
  const steps = Array.isArray(result.whatToDoNext)
    ? result.whatToDoNext.filter((step) => typeof step === 'string' && step.trim())
    : []

  useEffect(() => {
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel()
      }
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
    }
  }, [speechSupported])

  function stopSpeech() {
    if (speechSupported) {
      window.speechSynthesis.cancel()
    }
    setIsSpeaking(false)
  }

  function handleToggleSpeech() {
    if (!speechSupported) return

    if (isSpeaking) {
      stopSpeech()
      return
    }

    window.speechSynthesis.cancel()

    const parts = [
      `Verdict: ${result.verdict}.`,
      result.summary,
      ...steps.map((step, index) => `Step ${index + 1}: ${step}`),
    ].filter(Boolean)

    const utterance = new SpeechSynthesisUtterance(parts.join(' '))
    utterance.lang = SPEECH_LANG_MAP[language] || 'en-IN'
    utterance.onend = () => setIsSpeaking(false)
    utterance.onerror = () => setIsSpeaking(false)

    setIsSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }

  async function handleCopyWarning() {
    if (!result.shareableWarning) return
    try {
      await navigator.clipboard.writeText(result.shareableWarning)
      setCopied(true)
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = setTimeout(() => {
        setCopied(false)
      }, 2000)
    } catch {
      setCopied(false)
    }
  }

  function handleResetClick() {
    stopSpeech()
    onReset()
  }

  return (
    <div className="mt-8 space-y-6">
      <section
        className={`overflow-hidden rounded-2xl border bg-white shadow-sm ${theme.cardBorder}`}
      >
        <div className={`border-b px-5 py-5 sm:px-8 sm:py-6 ${theme.cardBorder} ${theme.headerBg}`}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${theme.iconBg}`}
              >
                <VerdictIcon className="h-7 w-7" aria-hidden="true" />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center rounded-full border px-3.5 py-1 text-base font-bold ${theme.badge}`}
                >
                  {result.verdict}
                </span>
                {result.scamType && (
                  <span
                    className={`inline-flex items-center rounded-full border px-3 py-1 text-sm font-medium ${theme.scamTypePill}`}
                  >
                    {result.scamType}
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              {speechSupported && (
                <button
                  type="button"
                  onClick={handleToggleSpeech}
                  className={`inline-flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-semibold shadow-xs transition ${
                    isSpeaking
                      ? 'border-indigo-600 bg-indigo-600 text-white hover:bg-indigo-700'
                      : 'border-slate-300 bg-white text-slate-800 hover:border-indigo-400 hover:text-indigo-700'
                  }`}
                >
                  {isSpeaking ? (
                    <>
                      <Square className="h-4 w-4 fill-current" aria-hidden="true" />
                      <span>Stop Reading</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4 w-4" aria-hidden="true" />
                      <span>Read Aloud</span>
                    </>
                  )}
                </button>
              )}

              <div className="w-full sm:w-44">
                <div className="mb-1.5 flex items-center justify-between text-sm font-semibold">
                  <span className="text-slate-600">Risk Score</span>
                  <span className={theme.scoreText}>{clampedScore} / 100</span>
                </div>
                <div
                  role="progressbar"
                  aria-valuenow={clampedScore}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label="Risk Score"
                  className="h-2.5 w-full overflow-hidden rounded-full bg-slate-200"
                >
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${theme.meterFill}`}
                    style={{ width: `${clampedScore}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs leading-snug text-slate-500">
                  AI-assisted risk estimate. This score is an indicator, not a verified probability or a guarantee that a message is safe.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="px-5 py-5 sm:px-8 sm:py-6">
          <p className="text-base leading-relaxed text-slate-800 sm:text-lg">{result.summary}</p>

          {hasAnySignal && (
            <div className="mt-4 flex flex-wrap gap-2">
              {hasShortenedUrls && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 sm:text-sm">
                  <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Shortened Link Detected</span>
                </span>
              )}
              {hasUpiTriggers && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 sm:text-sm">
                  <CreditCard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>UPI/Payment Trigger</span>
                </span>
              )}
              {hasUrgencyTriggers && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-900 sm:text-sm">
                  <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Urgency Tactic</span>
                </span>
              )}
            </div>
          )}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="flex items-center gap-2.5">
          <Flag className="h-5 w-5 text-rose-600" aria-hidden="true" />
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">Highlighted Red Flags</h2>
        </div>

        {redFlags.length > 0 ? (
          <ul className="mt-4 space-y-3">
            {redFlags.map((flag, index) => (
              <li
                key={`${flag.phrase}-${index}`}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <span
                  className={`inline-block rounded-md border px-2.5 py-1 text-sm font-semibold break-all ${theme.flagHighlight}`}
                >
                  "{flag.phrase}"
                </span>
                <p className="mt-2.5 text-base leading-relaxed text-slate-700">{flag.reason}</p>
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-4 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-emerald-900">
            <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            <p className="text-base font-medium">
              No major scam red flags were found in this message.
            </p>
          </div>
        )}
      </section>

      {steps.length > 0 && (
        <section className="rounded-2xl border border-indigo-200 bg-white p-5 shadow-sm sm:p-8">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">What To Do Next</h2>
          <ol className="mt-4 space-y-3.5">
            {steps.map((step, index) => (
              <li
                key={`${step}-${index}`}
                className="flex items-start gap-3.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                  {index + 1}
                </span>
                <p className="pt-0.5 text-base leading-relaxed font-medium text-slate-900 sm:text-lg">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </section>
      )}

      {result.shareableWarning && (
        <section className="rounded-2xl border border-slate-200 bg-slate-100/80 p-5 shadow-xs sm:p-8">
          <h2 className="text-lg font-bold text-slate-900 sm:text-xl">Warn Your Family</h2>
          <p className="mt-3 rounded-xl border border-slate-200 bg-white p-4 text-base leading-relaxed text-slate-800">
            {result.shareableWarning}
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleCopyWarning}
              className={`inline-flex min-h-11 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition sm:text-base ${
                copied
                  ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  : 'border-slate-300 bg-white text-slate-800 hover:border-indigo-400 hover:text-indigo-700'
              }`}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4" aria-hidden="true" />
                  <span>Copy Warning</span>
                </>
              )}
            </button>

            <a
              href={`https://wa.me/?text=${encodeURIComponent(result.shareableWarning)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-emerald-700 sm:text-base"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>Share on WhatsApp</span>
            </a>
          </div>
        </section>
      )}

      <div className="pt-2">
        <button
          type="button"
          onClick={handleResetClick}
          className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3 text-base font-semibold text-slate-800 shadow-xs transition hover:border-indigo-400 hover:bg-slate-50 focus:ring-4 focus:ring-indigo-600/20 focus:outline-none"
        >
          <RotateCcw className="h-5 w-5" aria-hidden="true" />
          <span>Check Another Message</span>
        </button>
      </div>
    </div>
  )
}
