import { useEffect, useState } from 'react'
import { Globe, ShieldCheck } from 'lucide-react'
import { getUiCopy } from '../utils/uiTranslations'

const LANGUAGES = ['English', 'Hindi', 'Malayalam']

export default function Header({ language, onLanguageChange, isLoading = false }) {
  const t = getUiCopy(language)
  const [isScrolled, setIsScrolled] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)

  useEffect(() => {
    function updateScrollState() {
      const scrollY = window.scrollY
      setIsScrolled(scrollY > 20)

      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      if (maxScroll > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (scrollY / maxScroll) * 100)))
      } else {
        setScrollProgress(0)
      }
    }

    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState, { passive: true })

    return () => {
      window.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
  }, [])

  return (
    <header
      className={`sticky top-0 z-30 w-full border-b border-white/10 backdrop-blur transition-all duration-300 ease-out ${
        isScrolled ? 'bg-[#081226] shadow-lg shadow-black/25' : 'bg-[#081226]/95'
      }`}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6">
        <a href="#" className="group flex items-center gap-2.5 text-white">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563EB] to-[#06B6D4] text-white shadow-sm transition-all duration-200 ease-out group-hover:scale-105 group-hover:rotate-[-4deg] group-hover:shadow-[0_0_18px_rgba(6,182,212,0.55)]">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-white transition-colors duration-200 group-hover:text-[#EFF6FF]">
            ScamShield
          </span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          <a
            href="#how-it-works"
            className="relative py-1 text-sm font-medium text-[#CBD5E1] transition-colors duration-200 ease-out hover:text-white after:absolute after:right-0 after:bottom-0 after:left-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-[#06B6D4] after:transition-transform after:duration-200 after:ease-out hover:after:scale-x-100"
          >
            {t.navHowItWorks}
          </a>
          <a
            href="#stay-safe"
            className="relative py-1 text-sm font-medium text-[#CBD5E1] transition-colors duration-200 ease-out hover:text-white after:absolute after:right-0 after:bottom-0 after:left-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-[#06B6D4] after:transition-transform after:duration-200 after:ease-out hover:after:scale-x-100"
          >
            {t.navStaySafe}
          </a>
          <a
            href="#faq"
            className="relative py-1 text-sm font-medium text-[#CBD5E1] transition-colors duration-200 ease-out hover:text-white after:absolute after:right-0 after:bottom-0 after:left-0 after:h-0.5 after:origin-left after:scale-x-0 after:bg-[#06B6D4] after:transition-transform after:duration-200 after:ease-out hover:after:scale-x-100"
          >
            {t.navFaq}
          </a>
        </nav>

        <div className="flex items-center">
          <label htmlFor="language-select" className="sr-only">
            Select language
          </label>
          <div className="relative flex items-center">
            <Globe
              className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#CBD5E1]"
              aria-hidden="true"
            />
            <select
              id="language-select"
              value={language}
              disabled={isLoading}
              onChange={(e) => onLanguageChange(e.target.value)}
              className="min-h-11 cursor-pointer rounded-full border border-white/20 bg-white/10 py-2 pr-7 pl-8 text-sm font-medium text-white transition-[border-color,background-color,box-shadow] duration-200 ease-out hover:border-[#06B6D4]/70 hover:bg-white/15 hover:shadow-[0_0_12px_rgba(6,182,212,0.35)] focus:border-[#06B6D4] focus:ring-2 focus:ring-[#06B6D4]/50 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang} className="bg-white text-[#0F172A]">
                  {lang}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-[#2563EB] via-[#06B6D4] to-[#67E8F9] transition-[width] duration-75 ease-out"
        style={{ width: `${scrollProgress}%` }}
      />
    </header>
  )
}
