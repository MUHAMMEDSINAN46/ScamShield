import { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  Flag,
  Info,
  Link2,
  MessageCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Square,
  Volume2,
} from 'lucide-react'
import ScrollReveal from './ScrollReveal'
import EmergencyRecovery from './EmergencyRecovery'
import { getLocalizedLanguageName, getUiCopy } from '../utils/uiTranslations'

const SPEECH_LANG_MAP = {
  English: 'en-IN',
  Hindi: 'hi-IN',
  Malayalam: 'ml-IN',
}

const VERDICT_THEMES = {
  Safe: {
    Icon: ShieldCheck,
    bannerBg: 'bg-[#ECFDF5] border-emerald-200',
    iconBg: 'bg-[#059669] text-white',
    badge: 'bg-[#059669] text-white',
    meterFill: 'bg-[#059669]',
    scoreText: 'text-[#059669]',
    flagHighlight: 'border-emerald-200 bg-[#ECFDF5] text-[#059669]',
  },
  Suspicious: {
    Icon: AlertTriangle,
    bannerBg: 'bg-[#FFFBEB] border-amber-200',
    iconBg: 'bg-[#D97706] text-white',
    badge: 'bg-[#D97706] text-white',
    meterFill: 'bg-[#D97706]',
    scoreText: 'text-[#D97706]',
    flagHighlight: 'border-amber-200 bg-[#FFFBEB] text-[#D97706]',
  },
  'High-Risk': {
    Icon: ShieldAlert,
    bannerBg: 'bg-[#FEF2F2] border-red-200',
    iconBg: 'bg-[#DC2626] text-white',
    badge: 'bg-[#DC2626] text-white',
    meterFill: 'bg-[#DC2626]',
    scoreText: 'text-[#DC2626]',
    flagHighlight: 'border-red-200 bg-[#FEF2F2] text-[#DC2626]',
  },
}

export default function VerdictDashboard({
  result,
  resultLanguage = 'English',
  uiLanguage = 'English',
  onReset,
}) {
  const t = getUiCopy(uiLanguage)
  const languageMismatch = uiLanguage !== resultLanguage
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [copied, setCopied] = useState(false)
  const [isRecoveryOpen, setIsRecoveryOpen] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const copyTimerRef = useRef(null)

  const safeResult = result && typeof result === 'object' ? result : {}
  const speechSupported = typeof window !== 'undefined' && 'speechSynthesis' in window
  const theme = VERDICT_THEMES[safeResult.verdict] || VERDICT_THEMES['High-Risk']
  const VerdictIcon = theme.Icon
  const clampedScore = Math.max(0, Math.min(100, Number(safeResult.riskScore) || 0))
  const signals = safeResult.detectedSignals || {}
  const hasShortenedUrls = Array.isArray(signals.shortenedUrls) && signals.shortenedUrls.length > 0
  const hasUpiTriggers = Array.isArray(signals.upiTriggers) && signals.upiTriggers.length > 0
  const hasUrgencyTriggers = Array.isArray(signals.urgencyTriggers) && signals.urgencyTriggers.length > 0
  const hasAnySignal = hasShortenedUrls || hasUpiTriggers || hasUrgencyTriggers
  const redFlags = Array.isArray(safeResult.redFlags)
    ? safeResult.redFlags.filter(
        (flag) =>
          flag &&
          typeof flag === 'object' &&
          typeof flag.phrase === 'string' &&
          flag.phrase.trim() &&
          typeof flag.reason === 'string' &&
          flag.reason.trim(),
      )
    : []
  const steps = Array.isArray(safeResult.whatToDoNext)
    ? safeResult.whatToDoNext.filter((step) => typeof step === 'string' && step.trim())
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

    try {
      const parts = [
        `Verdict: ${safeResult.verdict || 'High-Risk'}.`,
        safeResult.summary,
        ...steps.map((step, index) => `Step ${index + 1}: ${step}`),
      ].filter(Boolean)

      const utterance = new SpeechSynthesisUtterance(parts.join(' '))
      utterance.lang = SPEECH_LANG_MAP[resultLanguage] || 'en-IN'
      utterance.onend = () => setIsSpeaking(false)
      utterance.onerror = () => setIsSpeaking(false)

      setIsSpeaking(true)
      window.speechSynthesis.speak(utterance)
    } catch {
      setIsSpeaking(false)
    }
  }

  async function handleCopyWarning() {
    if (!safeResult.shareableWarning) return
    setCopyError(false)
    try {
      await navigator.clipboard.writeText(safeResult.shareableWarning)
      setCopied(true)
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
      }
      copyTimerRef.current = setTimeout(() => {
        setCopied(false)
      }, 2000)
    } catch {
      setCopied(false)
      setCopyError(true)
    }
  }

  function handleResetClick() {
    stopSpeech()
    setIsRecoveryOpen(false)
    onReset()
  }

  const showEmergencyCallout =
    result.verdict === 'High-Risk' || result.verdict === 'Suspicious'

  return (
    <ScrollReveal direction="scale" className="space-y-6">
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-[#FFFFFF] shadow-xl">
        <div className={`border-b px-5 py-5 sm:px-8 sm:py-6 ${theme.bannerBg}`}>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3.5">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl shadow-xs ${theme.iconBg}`}
              >
                <VerdictIcon className="h-6 w-6" aria-hidden="true" />
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`inline-flex items-center rounded-full px-3.5 py-1 text-sm font-bold ${theme.badge}`}
                >
                  {result.verdict}
                </span>
                {result.scamType && (
                  <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-[#0F172A] sm:text-sm">
                    {result.scamType}
                  </span>
                )}
              </div>
            </div>

            <div className="w-full sm:w-48">
              <div className="mb-1.5 flex items-center justify-between text-xs font-semibold sm:text-sm">
                <span className="text-[#475569]">{t.riskScore}</span>
                <span className={theme.scoreText}>{clampedScore} / 100</span>
              </div>
              <div
                role="progressbar"
                aria-valuenow={clampedScore}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={t.riskScore}
                className="h-2.5 w-full overflow-hidden rounded-full bg-white/90 ring-1 ring-slate-200"
              >
                <div
                  className={`h-full rounded-full transition-all duration-500 ${theme.meterFill}`}
                  style={{ width: `${clampedScore}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs leading-snug text-[#475569]">
                {t.riskDisclaimer}
              </p>
            </div>
          </div>
        </div>

        <div className="px-5 py-6 sm:px-8">
          {languageMismatch && (
            <div
              role="status"
              className="mb-4 flex items-start gap-2.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] px-3.5 py-2.5 text-xs leading-relaxed text-[#1E40AF] sm:text-sm"
            >
              <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                {t.languageMismatchNotice(getLocalizedLanguageName(uiLanguage, resultLanguage))}
              </span>
            </div>
          )}
          {showEmergencyCallout && (
            <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-xl border border-red-200 bg-[#FEF2F2] p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-2.5 w-2.5 shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#DC2626] opacity-75" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#DC2626]" />
                </span>
                <p className="text-sm font-semibold text-[#991B1B]">
                  Already clicked the link, installed an app, or sent money?
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsRecoveryOpen(true)}
                className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#DC2626] px-4 py-2 text-xs font-bold text-white shadow-xs transition-all duration-200 ease-out hover:-translate-y-0.5 hover:bg-red-700 hover:shadow-md active:scale-[0.98] sm:text-sm"
              >
                Open Emergency Recovery →
              </button>
            </div>
          )}

          <p className="break-words text-base leading-relaxed text-[#0F172A] sm:text-lg">{result.summary}</p>

          {hasAnySignal && (
            <div className="mt-4 flex flex-wrap gap-2">
              {hasShortenedUrls && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-red-200 bg-[#FEF2F2] px-3 py-1 text-xs font-semibold text-[#DC2626] transition-transform duration-200 ease-out hover:scale-105">
                  <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Shortened Link Detected</span>
                </span>
              )}
              {hasUpiTriggers && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-[#FFFBEB] px-3 py-1 text-xs font-semibold text-[#D97706] transition-transform duration-200 ease-out hover:scale-105">
                  <CreditCard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>UPI/Payment Trigger</span>
                </span>
              )}
              {hasUrgencyTriggers && (
                <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-[#FFFBEB] px-3 py-1 text-xs font-semibold text-[#D97706] transition-transform duration-200 ease-out hover:scale-105">
                  <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Urgency Tactic</span>
                </span>
              )}
            </div>
          )}

          <div className="mt-6 border-t border-slate-100 pt-6">
            <div className="flex items-center gap-2">
              <Flag className="h-4 w-4 text-[#DC2626]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[#0F172A]">{t.highlightedRedFlags}</h2>
            </div>

            {redFlags.length > 0 ? (
              <ul className="mt-3.5 space-y-3">
                {redFlags.map((flag, index) => (
                  <ScrollReveal key={`${flag.phrase}-${index}`} direction="up" delay={index * 80}>
                    <li className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 transition-all duration-200 ease-out hover:translate-x-1 hover:border-[#2563EB]/40 hover:shadow-sm">
                      <span
                        className={`inline-block rounded-md border px-2.5 py-1 text-xs font-semibold break-all sm:text-sm ${theme.flagHighlight}`}
                      >
                        &quot;{flag.phrase}&quot;
                      </span>
                      <p className="mt-2 text-sm leading-relaxed text-[#475569] sm:text-base">
                        {flag.reason}
                      </p>
                    </li>
                  </ScrollReveal>
                ))}
              </ul>
            ) : (
              <div className="mt-3.5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-[#ECFDF5] p-4 text-emerald-900">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-[#059669]" aria-hidden="true" />
                <p className="text-sm font-medium sm:text-base">
                  {t.noRedFlags}
                </p>
              </div>
            )}
          </div>

          {steps.length > 0 && (
            <div className="mt-6 border-t border-slate-100 pt-6">
              <h2 className="text-lg font-bold text-[#0F172A]">{t.whatToDoNext}</h2>
              <ol className="mt-3.5 space-y-3">
                {steps.map((step, index) => (
                  <ScrollReveal key={`${step}-${index}`} direction="up" delay={index * 80}>
                    <li className="flex items-start gap-3.5 rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] p-4 transition-all duration-200 ease-out hover:translate-x-1 hover:border-[#2563EB]/50 hover:shadow-sm">
                      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#2563EB] text-xs font-bold text-white">
                        {index + 1}
                      </span>
                      <p className="pt-0.5 break-words text-sm leading-relaxed font-medium text-[#0F172A] sm:text-base">
                        {step}
                      </p>
                    </li>
                  </ScrollReveal>
                ))}
              </ol>
            </div>
          )}

          {result.shareableWarning && (
            <div className="mt-6 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 sm:p-5">
              <p className="text-sm font-bold text-[#0F172A]">{t.warnYourFamily}</p>
              <p className="mt-2 break-words rounded-lg border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-[#475569]">
                {result.shareableWarning}
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:flex-wrap sm:items-center">
            {speechSupported && (
              <button
                type="button"
                onClick={handleToggleSpeech}
                className={`group inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] sm:w-auto ${
                  isSpeaking
                    ? 'border-[#2563EB] bg-[#2563EB] text-white'
                    : 'border-[#BFDBFE] bg-white text-[#0F172A] hover:border-[#2563EB] hover:bg-[#EFF6FF]'
                }`}
              >
                {isSpeaking ? (
                  <>
                    <Square
                      className="h-4 w-4 fill-current transition-transform duration-200 group-hover:scale-110"
                      aria-hidden="true"
                    />
                    <span>{t.stopReading}</span>
                  </>
                ) : (
                  <>
                    <Volume2
                      className="h-4 w-4 text-[#2563EB] transition-transform duration-200 group-hover:scale-110"
                      aria-hidden="true"
                    />
                    <span>{t.readAloud}</span>
                  </>
                )}
              </button>
            )}

            {result.shareableWarning && (
              <>
                <button
                  type="button"
                  onClick={handleCopyWarning}
                  className={`group inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-[transform,border-color,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-md active:scale-[0.98] sm:w-auto ${
                    copied
                      ? 'border-emerald-300 bg-[#ECFDF5] text-[#059669]'
                      : 'border-slate-300 bg-white text-[#0F172A] hover:border-[#2563EB] hover:bg-[#EFF6FF]'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check
                        className="h-4 w-4 transition-transform duration-200 group-hover:scale-110"
                        aria-hidden="true"
                      />
                      <span>{t.copied}</span>
                    </>
                  ) : (
                    <>
                      <Copy
                        className="h-4 w-4 text-[#2563EB] transition-transform duration-200 group-hover:scale-110"
                        aria-hidden="true"
                      />
                      <span>{copyError ? t.copyFailed : t.copyWarning}</span>
                    </>
                  )}
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(result.shareableWarning)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-[#059669] px-4 py-2.5 text-sm font-semibold text-white transition-[transform,background-color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:bg-[#047857] hover:shadow-md active:scale-[0.98] sm:w-auto"
                >
                  <MessageCircle
                    className="h-4 w-4 transition-transform duration-200 group-hover:scale-110"
                    aria-hidden="true"
                  />
                  <span>{t.shareWhatsApp}</span>
                </a>
              </>
            )}

            <button
              type="button"
              onClick={handleResetClick}
              className="group inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-[transform,border-color,background-color,color,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#2563EB] hover:shadow-md active:scale-[0.98] sm:ml-auto sm:w-auto"
            >
              <RotateCcw
                className="h-4 w-4 transition-transform duration-200 group-hover:scale-110"
                aria-hidden="true"
              />
              <span>{t.checkAnother}</span>
            </button>
          </div>
        </div>
      </section>

      <EmergencyRecovery
        isOpen={isRecoveryOpen}
        onClose={() => setIsRecoveryOpen(false)}
        result={result}
      />
    </ScrollReveal>
  )
}
