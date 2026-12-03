const URL_REGEX = /\b(?:https?:\/\/|www\.)[^\s<>"')]+/gi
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

  const lowerText = text.toLowerCase()

  return {
    urls,
    shortenedUrls: unique(shortenedUrls),
    upiTriggers: matchKeywords(lowerText, UPI_KEYWORDS),
    urgencyTriggers: matchKeywords(lowerText, URGENCY_PHRASES),
  }
}
