import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'
import { getSafeErrorMeta, logEvent } from './_logger.js'

const RATE_LIMIT_MAX_REQUESTS = 10
const RATE_LIMIT_WINDOW_MS = 60_000
const RATE_LIMIT_WINDOW = '60 s'

let cachedRatelimit = null
let cachedConfigKey = ''
let warnedLocalFallback = false
const localDevBuckets = new Map()

function isVercelOrProduction() {
  return (
    process.env.VERCEL === '1' ||
    process.env.VERCEL_ENV === 'production' ||
    process.env.VERCEL_ENV === 'preview' ||
    process.env.NODE_ENV === 'production'
  )
}

function normalizeIp(raw) {
  if (typeof raw !== 'string') return ''
  const trimmed = raw.trim()
  if (!trimmed) return ''
  return trimmed.startsWith('::ffff:') ? trimmed.slice(7) : trimmed
}

export function getClientIp(req) {
  const headers = req?.headers || {}

  // Prefer Vercel's trusted edge IP header; never trust arbitrary client-supplied x-forwarded-for.
  const realIp = normalizeIp(headers['x-real-ip'])
  if (realIp) return realIp

  const vercelForwarded = headers['x-vercel-forwarded-for']
  if (typeof vercelForwarded === 'string' && vercelForwarded.trim()) {
    const first = normalizeIp(vercelForwarded.split(',')[0])
    if (first) return first
  }

  const socketIp = normalizeIp(req?.socket?.remoteAddress)
  if (socketIp) return socketIp

  return 'unknown'
}

function getUpstashRatelimit() {
  const url = process.env.UPSTASH_REDIS_REST_URL?.trim()
  const token = process.env.UPSTASH_REDIS_REST_TOKEN?.trim()

  if (!url || !token) {
    return null
  }

  const configKey = `${url}::${token.length}`
  if (!cachedRatelimit || cachedConfigKey !== configKey) {
    const redis = new Redis({ url, token })
    cachedRatelimit = new Ratelimit({
      redis,
      limiter: Ratelimit.slidingWindow(RATE_LIMIT_MAX_REQUESTS, RATE_LIMIT_WINDOW),
      prefix: 'scamshield:analyze',
    })
    cachedConfigKey = configKey
  }

  return cachedRatelimit
}

function checkLocalDevLimit(ip) {
  const now = Date.now()
  const windowStart = now - RATE_LIMIT_WINDOW_MS
  const timestamps = (localDevBuckets.get(ip) || []).filter((ts) => ts > windowStart)

  if (timestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = timestamps[0]
    localDevBuckets.set(ip, timestamps)
    return {
      success: false,
      limit: RATE_LIMIT_MAX_REQUESTS,
      remaining: 0,
      reset: oldest + RATE_LIMIT_WINDOW_MS,
    }
  }

  timestamps.push(now)
  localDevBuckets.set(ip, timestamps)
  return {
    success: true,
    limit: RATE_LIMIT_MAX_REQUESTS,
    remaining: RATE_LIMIT_MAX_REQUESTS - timestamps.length,
    reset: now + RATE_LIMIT_WINDOW_MS,
  }
}

export async function enforceRateLimit(req, res, limiterOverride = null) {
  const ratelimit = limiterOverride || getUpstashRatelimit()

  if (!ratelimit) {
    if (isVercelOrProduction()) {
      logEvent('error', 'rate_limit_unconfigured', {
        missingVars: [
          !process.env.UPSTASH_REDIS_REST_URL?.trim() ? 'UPSTASH_REDIS_REST_URL' : null,
          !process.env.UPSTASH_REDIS_REST_TOKEN?.trim() ? 'UPSTASH_REDIS_REST_TOKEN' : null,
        ].filter(Boolean),
      })
      res.status(503).json({
        error: 'Service temporarily unavailable. Rate limiting is not configured.',
      })
      return false
    }

    if (!warnedLocalFallback) {
      warnedLocalFallback = true
      console.warn(
        '[ScamShield] UPSTASH_REDIS_REST_URL/TOKEN not set; using local development rate limiter (10 req / 60s).',
      )
    }

    const ip = getClientIp(req)
    const localResult = checkLocalDevLimit(ip)
    return applyRateLimitResult(res, localResult)
  }

  const ip = getClientIp(req)
  let result
  try {
    result = await ratelimit.limit(ip)
  } catch (error) {
    logEvent('error', 'rate_limit_backend_error', getSafeErrorMeta(error))
    res.status(503).json({
      error: 'Service temporarily unavailable. Please try again shortly.',
    })
    return false
  }

  return applyRateLimitResult(res, result)
}

function applyRateLimitResult(res, result) {
  if (typeof res.setHeader === 'function') {
    if (typeof result.limit === 'number') {
      res.setHeader('X-RateLimit-Limit', String(result.limit))
    }
    if (typeof result.remaining === 'number') {
      res.setHeader('X-RateLimit-Remaining', String(Math.max(0, result.remaining)))
    }
    if (typeof result.reset === 'number') {
      res.setHeader('X-RateLimit-Reset', String(result.reset))
    }
  }

  if (!result.success) {
    if (typeof res.setHeader === 'function' && typeof result.reset === 'number') {
      const retryAfterSeconds = Math.max(1, Math.ceil((result.reset - Date.now()) / 1000))
      res.setHeader('Retry-After', String(retryAfterSeconds))
    }
    res.status(429).json({
      error: 'Too many requests. Please wait a moment and try again.',
    })
    return false
  }

  return true
}

export function resetRateLimitStateForTests() {
  cachedRatelimit = null
  cachedConfigKey = ''
  warnedLocalFallback = false
  localDevBuckets.clear()
}
