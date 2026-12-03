import { useEffect, useState } from 'react'
import { Loader2, Shield } from 'lucide-react'

const STEPS = [
  'Checking links and sender patterns...',
  'Detecting urgency and payment traps...',
  'Generating your safety report...',
]

export default function ScanningState() {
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
      className="mt-6 rounded-2xl border border-indigo-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <Shield className="h-7 w-7" aria-hidden="true" />
          <Loader2
            className="absolute -right-1.5 -bottom-1.5 h-6 w-6 animate-spin rounded-full bg-white text-indigo-600 p-0.5 shadow-xs"
            aria-hidden="true"
          />
        </div>

        <h2 className="text-lg font-semibold text-slate-900 sm:text-xl">
          Analyzing for scam signals...
        </h2>

        <p className="mt-2 text-base font-medium text-indigo-700 transition-opacity duration-300">
          {STEPS[stepIndex]}
        </p>

        <div className="mt-5 flex items-center gap-2" aria-hidden="true">
          {STEPS.map((step, index) => (
            <span
              key={step}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === stepIndex ? 'w-7 bg-indigo-600' : 'w-2 bg-indigo-200'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
