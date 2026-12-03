import { Globe, ShieldCheck } from 'lucide-react'

const LANGUAGES = ['English', 'Hindi', 'Malayalam']

export default function Header({ language, onLanguageChange }) {
  return (
    <header className="w-full border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-start gap-3.5 sm:items-center">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm">
            <ShieldCheck className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">ScamShield</h1>
            <p className="mt-0.5 text-sm text-slate-600 sm:text-base">
              Check suspicious SMS, WhatsApp forwards, and payment links in seconds.
            </p>
          </div>
        </div>

        <div className="flex items-center self-start sm:self-auto">
          <label htmlFor="language-select" className="sr-only">
            Select language
          </label>
          <div className="relative flex items-center">
            <Globe
              className="pointer-events-none absolute left-3 h-4 w-4 text-slate-500"
              aria-hidden="true"
            />
            <select
              id="language-select"
              value={language}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="min-h-10 cursor-pointer rounded-lg border border-slate-300 bg-white py-2 pr-8 pl-9 text-sm font-medium text-slate-800 shadow-xs transition hover:border-indigo-400 focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/20 focus:outline-none"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>
    </header>
  )
}
