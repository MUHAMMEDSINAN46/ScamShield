const URL_REGEX = /\b(?:https?:\/\/|www\.)[^\s<>"')]+/gi
const PHONE_REGEX = /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/g
const UPI_REGEX = /\b[a-zA-Z0-9._-]+@[a-zA-Z]{2,}(?:\.[a-zA-Z]{2,})?\b/g

const SHORTENER_DOMAINS = [
  'bit.ly',
  'tinyurl.com',
  't.co',
  'cutt.ly',
  'rb.gy',
  'is.gd',
  'shorturl.at',
]
const UPI_KEYWORDS = [
  'upi',
  'collect request',
  'enter pin',
  'kyc',
  'cashback',
  'pan update',
  'account blocked',
  'verify now',
]
const URGENCY_PHRASES = [
  'within 2 hours',
  'immediately',
  'urgent',
  'suspended',
  'last warning',
  'expire today',
  'act now',
]
const EXCLUDED_EMAIL_DOMAINS = new Set([
  'gmail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'icloud.com',
  'live.com',
  'protonmail.com',
  'rediffmail.com',
  'yahoo.co.in',
])

function unique(items) {
  return Array.from(new Set(items))
}

function matchKeywords(lowerText, keywords) {
  return unique(keywords.filter((keyword) => lowerText.includes(keyword)))
}

export function extractSignals(text) {
  if (typeof text !== 'string' || !text.trim()) {
    return {
      urls: [],
      shortenedUrls: [],
      upiTriggers: [],
      urgencyTriggers: [],
      phoneNumbers: [],
      upiIds: [],
    }
  }

  const urls = unique((text.match(URL_REGEX) || []).map((url) => url.replace(/[.,!?;:]+$/, '')))
  const shortenedUrls = urls.filter((url) => {
    const normalized = url.toLowerCase()
    return SHORTENER_DOMAINS.some(
      (domain) =>
        normalized.includes(`://${domain}/`) ||
        normalized.includes(`://${domain}`) ||
        normalized.startsWith(`www.${domain}`),
    )
  })

  const phoneNumbers = unique(
    (text.match(PHONE_REGEX) || []).map((num) => num.replace(/\s+/g, ' ').trim()),
  )

  const upiIds = unique(
    (text.match(UPI_REGEX) || []).filter((handle) => {
      const domain = handle.split('@')[1]?.toLowerCase() || ''
      return domain && !EXCLUDED_EMAIL_DOMAINS.has(domain) && !domain.includes('.')
    }),
  )

  const lowerText = text.toLowerCase()

  return {
    urls,
    shortenedUrls: unique(shortenedUrls),
    upiTriggers: matchKeywords(lowerText, UPI_KEYWORDS),
    urgencyTriggers: matchKeywords(lowerText, URGENCY_PHRASES),
    phoneNumbers,
    upiIds,
  }
}
