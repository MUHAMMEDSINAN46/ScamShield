import { useEffect, useState } from 'react'
import {
  AlertOctagon,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  PhoneCall,
  X,
} from 'lucide-react'

const SCENARIOS = [
  {
    id: 'opened-link',
    label: 'Just opened the link',
    steps: [
      'Close the browser tab immediately and do not tap anything else on the page.',
      'Do not enter any phone number, OTP, card number, or UPI PIN.',
      'Clear your browser cache/site data and check your Downloads folder to ensure nothing auto-downloaded.',
      'Block and report the sender inside SMS or WhatsApp.',
    ],
  },
  {
    id: 'entered-details',
    label: 'Entered UPI PIN / OTP / Bank Details',
    steps: [
      "Call your bank's official helpline immediately (number on the back of your card) to freeze UPI and cards.",
      'Change your UPI PIN and net-banking password immediately from a different trusted device.',
      'Watch your SMS/email alerts closely for any unauthorized debits.',
      'If any money is deducted, call 1930 immediately and submit the auto-drafted report below.',
    ],
  },
  {
    id: 'installed-apk',
    label: 'Installed an APK / Unknown App',
    steps: [
      'Turn on Airplane Mode IMMEDIATELY to cut off scammer remote access and SMS/OTP forwarding.',
      'Do not open any banking, UPI, or wallet apps on this phone.',
      'Uninstall the unknown app (if blocked, restart in Safe Mode and revoke Device Admin / Accessibility permissions first).',
      "From another family member's phone, alert your bank and call 1930 if any transaction happened.",
    ],
  },
  {
    id: 'sent-money',
    label: 'Already sent money',
    steps: [
      "Call 1930 (National Cybercrime Helpline) IMMEDIATELY—reporting within the first hour gives banks the highest chance to freeze the fraudster's account.",
      'Save screenshots of the UPI Transaction ID (UTR), payment receipt, and scammer chat.',
      'Copy the pre-filled report below and file it on cybercrime.gov.in right away.',
      "Notify your bank's official fraud/dispute desk with your 1930 acknowledgement number.",
    ],
  },
]

function buildReportText(result, scenarioLabel, timestamp) {
  const evidence = result?.extractedEvidence || {}
  const signals = result?.detectedSignals || {}

  const urls =
    Array.isArray(evidence.suspiciousUrls) && evidence.suspiciousUrls.length > 0
      ? evidence.suspiciousUrls
      : Array.isArray(signals.urls)
        ? signals.urls
        : []

  const sender =
    evidence.senderOrPhone && evidence.senderOrPhone !== 'Not visible'
      ? evidence.senderOrPhone
      : signals.phoneNumbers?.[0] || 'Not visible'

  const upi =
    evidence.upiIdOrAccount && evidence.upiIdOrAccount !== 'Not visible'
      ? evidence.upiIdOrAccount
      : signals.upiIds?.[0] || 'Not visible'

  const summary = evidence.incidentSummary || result?.summary || 'Suspected phishing or scam attempt.'

  return [
    'CYBERCRIME / SUSPECTED FRAUD INCIDENT REPORT',
    `Date & Time: ${timestamp}`,
    `Scam Category: ${result?.scamType || 'Suspected Scam / Phishing'}`,
    `Victim Action: ${scenarioLabel}`,
    `Suspect Phone / Sender: ${sender}`,
    `Suspicious URL(s): ${urls.length > 0 ? urls.join(', ') : 'None'}`,
    `Suspect UPI ID / Account: ${upi}`,
    'Transaction / UTR ID: [Enter UTR / Transaction Reference Number if money was debited]',
    `Incident Summary: ${summary}`,
  ].join('\n')
}

export default function EmergencyRecovery({ isOpen, onClose, result }) {
  const [selectedScenarioId, setSelectedScenarioId] = useState(SCENARIOS[0].id)
  const [checkedSteps, setCheckedSteps] = useState({})
  const [reportText, setReportText] = useState(() =>
    buildReportText(result, SCENARIOS[0].label, new Date().toLocaleString('en-IN')),
  )
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        onClose()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [isOpen, onClose])

  if (!isOpen) return null

  const activeScenario =
    SCENARIOS.find((scenario) => scenario.id === selectedScenarioId) || SCENARIOS[0]

  function handleSelectScenario(scenario) {
    setSelectedScenarioId(scenario.id)
    setReportText(buildReportText(result, scenario.label, new Date().toLocaleString('en-IN')))
  }

  function handleToggleStep(stepIndex) {
    const key = `${activeScenario.id}:${stepIndex}`
    setCheckedSteps((prev) => ({
      ...prev,
      [key]: !prev[key],
    }))
  }

  async function handleCopyReport() {
    try {
      await navigator.clipboard.writeText(reportText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  function handleDownloadReport() {
    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'scamshield-cybercrime-report.txt'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="emergency-recovery-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#081226]/75 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <div className="max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-t-2xl border border-slate-200 bg-white shadow-2xl transition-transform duration-300 ease-out sm:rounded-2xl">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-red-200 bg-[#DC2626] px-5 py-4 text-white sm:px-6 sm:py-5">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/15 text-white">
              <AlertOctagon className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 id="emergency-recovery-title" className="text-lg font-bold sm:text-xl">
                Emergency Recovery Mode
              </h2>
              <p className="mt-0.5 text-xs text-red-100 sm:text-sm">
                Stay calm. Follow the exact steps below for what happened.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Emergency Recovery Mode"
            className="cursor-pointer rounded-full p-1.5 text-white/90 transition hover:bg-white/15 hover:text-white"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="space-y-6 p-5 sm:p-6">
          <div>
            <p className="text-xs font-bold tracking-wider text-[#DC2626] uppercase">
              Step 1 — What happened?
            </p>
            <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {SCENARIOS.map((scenario) => {
                const isSelected = scenario.id === activeScenario.id
                return (
                  <button
                    key={scenario.id}
                    type="button"
                    onClick={() => handleSelectScenario(scenario)}
                    className={`cursor-pointer rounded-xl border px-4 py-3 text-left text-sm font-semibold transition-all duration-200 ease-out ${
                      isSelected
                        ? 'border-[#DC2626] bg-[#FEF2F2] text-[#DC2626] shadow-xs'
                        : 'border-slate-200 bg-[#F8FAFC] text-[#0F172A] hover:border-[#081226]/40 hover:bg-white'
                    }`}
                  >
                    {scenario.label}
                  </button>
                )
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold tracking-wider text-[#0F172A] uppercase">
              Step 2 — Golden Hour Action Checklist
            </p>
            <ul className="mt-2.5 space-y-2.5">
              {activeScenario.steps.map((step, index) => {
                const isChecked = Boolean(checkedSteps[`${activeScenario.id}:${index}`])
                return (
                  <li key={`${activeScenario.id}-${index}`}>
                    <button
                      type="button"
                      onClick={() => handleToggleStep(index)}
                      className={`flex w-full cursor-pointer items-start gap-3 rounded-xl border p-3.5 text-left transition-all duration-200 ease-out ${
                        isChecked
                          ? 'border-emerald-200 bg-[#ECFDF5]'
                          : 'border-slate-200 bg-[#F8FAFC] hover:border-[#2563EB]/40 hover:bg-white'
                      }`}
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                          isChecked
                            ? 'border-[#059669] bg-[#059669] text-white'
                            : 'border-slate-300 bg-white text-transparent'
                        }`}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <span
                        className={`text-sm leading-relaxed font-medium ${
                          isChecked ? 'text-[#059669] line-through' : 'text-[#0F172A]'
                        }`}
                      >
                        {step}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-red-200 bg-[#FEF2F2] p-3.5">
            <a
              href="tel:1930"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#DC2626] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:-translate-y-0.5 hover:bg-red-700 sm:text-sm"
            >
              <PhoneCall className="h-4 w-4" aria-hidden="true" />
              <span>Call 1930 Helpline</span>
            </a>

            <a
              href="https://cybercrime.gov.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition hover:-translate-y-0.5 hover:border-[#2563EB] hover:text-[#2563EB] sm:text-sm"
            >
              <span>cybercrime.gov.in</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>

            <a
              href="https://sancharsaathi.gov.in/sfc/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] transition hover:-translate-y-0.5 hover:border-[#2563EB] hover:text-[#2563EB] sm:text-sm"
            >
              <span>Report on Chakshu (Sanchar Saathi)</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="cybercrime-report-textarea"
                className="text-xs font-bold tracking-wider text-[#0F172A] uppercase"
              >
                Step 3 — Auto-Drafted Official Cybercrime &amp; Chakshu Report
              </label>
              <span className="text-xs font-medium text-[#475569]">Editable before copying</span>
            </div>

            <textarea
              id="cybercrime-report-textarea"
              rows={9}
              value={reportText}
              onChange={(e) => setReportText(e.target.value)}
              className="mt-2.5 w-full resize-y rounded-xl border border-slate-300 bg-[#F8FAFC] p-3.5 font-mono text-xs leading-relaxed text-[#0F172A] focus:border-[#2563EB] focus:bg-white focus:ring-2 focus:ring-[#2563EB] focus:outline-none"
            />

            <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={handleCopyReport}
                className={`inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all duration-200 ease-out hover:-translate-y-0.5 ${
                  copied
                    ? 'border-emerald-300 bg-[#ECFDF5] text-[#059669]'
                    : 'border-[#2563EB] bg-[#2563EB] text-white hover:bg-[#1D4ED8]'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Report Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    <span>Copy Report for Portal</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleDownloadReport}
                className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#0F172A] transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#2563EB] hover:bg-[#EFF6FF] hover:text-[#2563EB]"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>Download Report (.txt)</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
