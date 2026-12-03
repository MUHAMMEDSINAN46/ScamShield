import { useState } from 'react'
import { ChevronDown, Globe, Layers, PhoneCall, ShieldAlert, ShieldCheck, Smartphone, Zap } from 'lucide-react'
import ScrollReveal from './ScrollReveal'

const CAPABILITIES = [
  {
    Icon: Layers,
    title: '2 Input Modes',
    description: 'Analyze pasted SMS text or uploaded chat screenshots',
  },
  {
    Icon: Globe,
    title: '3 Languages',
    description: 'Clear explanations in English, Hindi, and Malayalam',
  },
  {
    Icon: Zap,
    title: 'Instant AI Scan',
    description: 'Checks URLs, UPI traps, and urgency tactics in seconds',
  },
]

const HOW_IT_WORKS = [
  {
    step: '1.',
    text: 'Paste a message or upload a screenshot directly',
  },
  {
    step: '2.',
    text: 'ScamShield scans links, UPI triggers, and red-flag patterns',
  },
  {
    step: '3.',
    text: 'Get an instant verdict, highlighted clues, and guided next steps',
  },
]

const STAY_SAFE_CARDS = [
  {
    Icon: PhoneCall,
    title: 'Been scammed?',
    description:
      "Freeze your card, block the UPI ID, and call India's 1930 cybercrime helpline immediately.",
  },
  {
    Icon: ShieldAlert,
    title: 'Report a scam',
    description: 'File a complaint on cybercrime.gov.in or forward spam SMS to 1909.',
  },
  {
    Icon: Smartphone,
    title: 'Spot UPI & KYC traps',
    description:
      'Remember: You never need to enter your UPI PIN or tap a shortened link to receive money.',
  },
]

const FAQS = [
  {
    question: 'Can I check a suspicious link before clicking it?',
    answer:
      'Yes. Copy the full message or link without opening it and paste it into ScamShield. We inspect the domain, URL shorteners, and surrounding text before you ever tap.',
  },
  {
    question: 'What should I do if I already clicked a link or shared my PIN?',
    answer:
      'Immediately call your bank to freeze your account or card, change your UPI PIN and banking passwords, and report the incident by calling 1930 or visiting cybercrime.gov.in.',
  },
  {
    question: 'Does HTTPS (the padlock icon) guarantee a website is safe?',
    answer:
      'No. Phishing sites also use HTTPS encryption. The padlock only means the connection is encrypted, not that the website belongs to your bank or courier company.',
  },
  {
    question: 'Why are shortened links like bit.ly or tinyurl.com risky in SMS?',
    answer:
      'Shortened links hide the real destination website. Legitimate banks and government services rarely use public link shorteners for KYC updates or payment requests.',
  },
  {
    question: 'Are my pasted messages or screenshots stored?',
    answer:
      'No. Your text and screenshots are analyzed in real time and are not saved in any database or shared with third parties.',
  },
]

export default function InfoSections() {
  const [openFaqIndex, setOpenFaqIndex] = useState(0)

  return (
    <>
      <section className="bg-[#FFFFFF] py-14 px-4 sm:px-6">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-8 text-center md:grid-cols-3">
          {CAPABILITIES.map(({ Icon, title, description }, index) => (
            <ScrollReveal key={title} direction="up" delay={index * 120} className="h-full">
              <div className="group flex h-full flex-col items-center rounded-2xl border border-transparent px-5 py-6 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#2563EB]/40 hover:bg-[#FFFFFF] hover:shadow-lg hover:shadow-[#2563EB]/10">
                <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB] transition-all duration-300 ease-out group-hover:scale-110 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-[#2563EB] group-hover:to-[#06B6D4] group-hover:text-white">
                  <Icon className="h-6 w-6" aria-hidden="true" />
                </div>
                <h2 className="text-lg font-bold text-[#0F172A]">{title}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">{description}</p>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      <section id="how-it-works" className="bg-[#F8FAFC] py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <ScrollReveal direction="up">
            <h2 className="text-center text-[clamp(1.5rem,3.2vw,1.875rem)] font-bold tracking-tight text-[#0F172A]">
              How it works
            </h2>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {HOW_IT_WORKS.map((item, index) => (
              <ScrollReveal key={item.step} direction="up" delay={index * 120} className="h-full">
                <div className="group h-full rounded-2xl border border-slate-200 bg-[#FFFFFF] p-6 shadow-xs transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#2563EB]/40 hover:shadow-lg hover:shadow-[#2563EB]/10">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#BFDBFE] bg-[#EFF6FF] text-base font-bold text-[#2563EB] transition-all duration-300 ease-out group-hover:scale-110 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-[#2563EB] group-hover:to-[#06B6D4] group-hover:text-white">
                    {item.step}
                  </span>
                  <p className="mt-4 text-base font-semibold leading-relaxed text-[#0F172A]">
                    {item.text}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <section id="stay-safe" className="bg-[#FFFFFF] py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <ScrollReveal direction="up">
            <h2 className="text-center text-[clamp(1.5rem,3.2vw,1.875rem)] font-bold tracking-tight text-[#0F172A]">
              Learn how to stay safe
            </h2>
          </ScrollReveal>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {STAY_SAFE_CARDS.map(({ Icon, title, description }, index) => (
              <ScrollReveal key={title} direction="up" delay={index * 120} className="h-full">
                <article className="group h-full rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6 transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#2563EB]/40 hover:bg-[#FFFFFF] hover:shadow-lg hover:shadow-[#2563EB]/10">
                  <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[#BFDBFE] bg-[#EFF6FF] text-[#2563EB] transition-all duration-300 ease-out group-hover:scale-110 group-hover:border-transparent group-hover:bg-gradient-to-br group-hover:from-[#2563EB] group-hover:to-[#06B6D4] group-hover:text-white">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <h3 className="text-lg font-bold text-[#0F172A]">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#475569]">{description}</p>
                </article>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      <section id="faq" className="bg-[#F8FAFC] py-16 px-4 sm:px-6">
        <div className="mx-auto max-w-3xl">
          <ScrollReveal direction="up">
            <h2 className="text-center text-[clamp(1.5rem,3.2vw,1.875rem)] font-bold tracking-tight text-[#0F172A]">
              Frequently asked questions about ScamShield
            </h2>
          </ScrollReveal>

          <div className="mt-10 divide-y divide-slate-200 overflow-hidden rounded-2xl border border-slate-200 bg-[#FFFFFF]">
            {FAQS.map((faq, index) => {
              const isOpen = openFaqIndex === index
              return (
                <ScrollReveal key={faq.question} direction="up" delay={index * 70}>
                  <div className="transition-colors duration-200 ease-out hover:bg-[#F8FAFC]">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqIndex(isOpen ? -1 : index)}
                      className="group flex w-full cursor-pointer items-center justify-between gap-4 px-6 py-5 text-left"
                    >
                      <span className="text-base font-semibold text-[#0F172A] transition-transform duration-200 ease-out group-hover:translate-x-0.5">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#475569] transition-all duration-200 ease-out group-hover:text-[#2563EB] ${
                          isOpen ? 'rotate-180 text-[#2563EB]' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                    {isOpen && (
                      <div className="px-6 pb-5 text-sm leading-relaxed text-[#475569] sm:text-base">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                </ScrollReveal>
              )
            })}
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 bg-[#081226] py-10 px-4 text-[#CBD5E1] sm:px-6">
        <ScrollReveal direction="up">
          <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#2563EB] to-[#06B6D4] text-white">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="font-display text-base font-bold text-white">ScamShield</span>
              </div>
              <p className="mt-2 text-sm text-[#CBD5E1]">
                Plain-language AI protection against SMS, WhatsApp, and UPI scams.
              </p>
            </div>

            <p className="max-w-md text-xs leading-relaxed text-slate-400 sm:text-right">
              ScamShield is an AI safety assistant. Always verify urgent payment or KYC requests
              directly through your official bank or courier app.
            </p>
          </div>
        </ScrollReveal>
      </footer>
    </>
  )
}
