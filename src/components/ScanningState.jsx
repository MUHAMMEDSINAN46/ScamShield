import { useEffect, useState } from 'react'
import { Loader2, Shield } from 'lucide-react'
import { getUiCopy } from '../utils/uiTranslations'

const STEPS = [
  'Checking links and sender patterns...',
  'Detecting urgency and payment traps...',
  'Generating your safety report...',
]

export default function ScanningState({ language = 'English' }) {
  const t = getUiCopy(language)
  const [stepIndex, setStepIndex] = useState(0)

  useEffect(() => {
    const intervalId = setInterval(() => {
      setStepIndex((prev) => (prev + 1) % STEPS.length)
    }, 1200)

    return () => clearInterval(intervalId)
  }, [])

  return (
    <section
      aria-live="polite"
      className="rounded-2xl border border-slate-200 bg-[#FFFFFF] p-6 shadow-xl sm:p-8"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB]">
          <Shield className="h-7 w-7" aria-hidden="true" />
          <Loader2
            className="absolute -right-1 -bottom-1 h-6 w-6 animate-spin rounded-full border border-[#BFDBFE] bg-white p-0.5 text-[#06B6D4] shadow-xs"
            aria-hidden="true"
          />
        </div>

        <h2 className="text-xl font-bold text-[#0F172A]">{t.analyzingTitle}</h2>

        <p className="mt-2 text-sm font-medium text-[#2563EB] sm:text-base">{STEPS[stepIndex]}</p>

        <div className="mt-5 flex items-center gap-2" aria-hidden="true">
          {STEPS.map((step, index) => (
            <span
              key={step}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === stepIndex
                  ? 'w-7 bg-gradient-to-r from-[#2563EB] to-[#06B6D4]'
                  : 'w-2 bg-[#BFDBFE]'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
