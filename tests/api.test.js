import test from 'node:test'
import assert from 'node:assert/strict'
import analyzeHandler from '../api/analyze.js'
import healthHandler from '../api/health.js'
import { resetRateLimitStateForTests } from '../api/_rateLimit.js'
import { analyzeMessage } from '../src/utils/analyzeMessage.js'

function createMockRes() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    setHeader(key, value) {
      this.headers[key] = value
    },
    status(code) {
      this.statusCode = code
      return this
    },
    json(payload) {
      this.body = payload
      return this
    },
  }
}

function createAllowingLimiter() {
  return {
    async limit() {
      return { success: true, limit: 10, remaining: 9, reset: Date.now() + 60_000 }
    },
  }
}

function createBlockingLimiter() {
  return {
    async limit() {
      return { success: false, limit: 10, remaining: 0, reset: Date.now() + 30_000 }
    },
  }
}

function createMockAiClient(textOrError, onCall) {
  return {
    models: {
      async generateContent(params) {
        if (onCall) onCall(params)
        if (textOrError instanceof Error) {
          throw textOrError
        }
        return { text: textOrError }
      },
    },
  }
}

test('GET /api/health returns 200 and POST returns 405', async () => {
  const getRes = createMockRes()
  await healthHandler({ method: 'GET' }, getRes)
  assert.equal(getRes.statusCode, 200)
  assert.equal(getRes.body.status, 'ok')
  assert.equal(typeof getRes.body.geminiConfigured, 'boolean')
  assert.equal(typeof getRes.body.rateLimitConfigured, 'boolean')

  const postRes = createMockRes()
  await healthHandler({ method: 'POST' }, postRes)
  assert.equal(postRes.statusCode, 405)
})

test('analyze handler rejects non-POST with 405', async () => {
  const res = createMockRes()
  await analyzeHandler({ method: 'GET', headers: {} }, res)
  assert.equal(res.statusCode, 405)
})

test('analyze handler rejects missing fields and invalid payload types with 400', async () => {
  for (const body of [{}, null, 'invalid-string', [], { text: 12345 }, { text: '   ' }]) {
    const res = createMockRes()
    await analyzeHandler(
      { method: 'POST', headers: { 'x-real-ip': '198.51.100.1' }, body },
      res,
      { limiterOverride: createAllowingLimiter() },
    )
    assert.equal(res.statusCode, 400)
  }
})

test('analyze handler rejects oversized text (>5000 chars) with 400', async () => {
  const res = createMockRes()
  await analyzeHandler(
    {
      method: 'POST',
      headers: { 'x-real-ip': '198.51.100.2' },
      body: { text: 'a'.repeat(5001) },
    },
    res,
    { limiterOverride: createAllowingLimiter() },
  )
  assert.equal(res.statusCode, 400)
})

test('analyze handler rejects unsupported MIME type, invalid base64, spoofed bytes, and >3MB image', async () => {
  const badMimeRes = createMockRes()
  await analyzeHandler(
    {
      method: 'POST',
      headers: { 'x-real-ip': '198.51.100.3' },
      body: { imageBase64: 'SGVsbG8=', mimeType: 'image/svg+xml' },
    },
    badMimeRes,
    { limiterOverride: createAllowingLimiter() },
  )
  assert.equal(badMimeRes.statusCode, 400)

  const badB64Res = createMockRes()
  await analyzeHandler(
    {
      method: 'POST',
      headers: { 'x-real-ip': '198.51.100.3' },
      body: { imageBase64: 'not*valid*base64!!!', mimeType: 'image/png' },
    },
    badB64Res,
    { limiterOverride: createAllowingLimiter() },
  )
  assert.equal(badB64Res.statusCode, 400)

  const spoofedRes = createMockRes()
  await analyzeHandler(
    {
      method: 'POST',
      headers: { 'x-real-ip': '198.51.100.3' },
      body: { imageBase64: Buffer.from('not-an-image-payload').toString('base64'), mimeType: 'image/png' },
    },
    spoofedRes,
    { limiterOverride: createAllowingLimiter() },
  )
  assert.equal(spoofedRes.statusCode, 400)

  const oversizedBase64 = Buffer.alloc(3 * 1024 * 1024 + 10, 1).toString('base64')
  const bigRes = createMockRes()
  await analyzeHandler(
    {
      method: 'POST',
      headers: { 'x-real-ip': '198.51.100.3' },
      body: { imageBase64: oversizedBase64, mimeType: 'image/jpeg' },
    },
    bigRes,
    { limiterOverride: createAllowingLimiter() },
  )
  assert.equal(bigRes.statusCode, 413)
})

test('analyze handler accepts valid JPEG magic bytes even if client mimeType differs', async () => {
  const validJpegBytes = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01])
  let capturedMime = null
  const res = createMockRes()
  await analyzeHandler(
    {
      method: 'POST',
      headers: { 'x-real-ip': '198.51.100.3' },
      body: { imageBase64: validJpegBytes.toString('base64'), mimeType: 'image/png' },
    },
    res,
    {
      limiterOverride: createAllowingLimiter(),
      createAiClient: () =>
        createMockAiClient(
          JSON.stringify({
            verdict: 'Safe',
            riskScore: 5,
            scamType: 'Safe Screenshot',
            summary: 'No scam detected.',
            redFlags: [],
            whatToDoNext: ['No action needed'],
            shareableWarning: 'Safe.',
          }),
          (params) => {
            const imgPart = params.contents.find((c) => c && typeof c === 'object' && c.inlineData)
            capturedMime = imgPart?.inlineData?.mimeType
          },
        ),
    },
  )
  assert.equal(res.statusCode, 200)
  assert.equal(capturedMime, 'image/jpeg')
})

test('analyze handler returns 429 on rate limit without invoking Gemini', async () => {
  let geminiCalled = false
  const res = createMockRes()
  await analyzeHandler(
    {
      method: 'POST',
      headers: { 'x-real-ip': '198.51.100.4' },
      body: { text: 'Check this message' },
    },
    res,
    {
      limiterOverride: createBlockingLimiter(),
      createAiClient: () =>
        createMockAiClient('{}', () => {
          geminiCalled = true
        }),
    },
  )
  assert.equal(res.statusCode, 429)
  assert.ok(Number(res.headers['Retry-After']) >= 1)
  assert.equal(geminiCalled, false)
})

test('analyze handler fails securely with 503 when GEMINI_API_KEY is missing', async () => {
  const prevKey = process.env.GEMINI_API_KEY
  delete process.env.GEMINI_API_KEY
  const res = createMockRes()
  await analyzeHandler(
    {
      method: 'POST',
      headers: { 'x-real-ip': '198.51.100.5' },
      body: { text: 'Check this message' },
    },
    res,
    { limiterOverride: createAllowingLimiter() },
  )
  assert.equal(res.statusCode, 503)
  if (prevKey !== undefined) process.env.GEMINI_API_KEY = prevKey
})

test('analyze handler fails securely with 503 when Upstash config is missing in production', async () => {
  resetRateLimitStateForTests()
  const prevVercel = process.env.VERCEL
  process.env.VERCEL = '1'
  delete process.env.UPSTASH_REDIS_REST_URL
  delete process.env.UPSTASH_REDIS_REST_TOKEN

  const res = createMockRes()
  await analyzeHandler(
    {
      method: 'POST',
      headers: { 'x-real-ip': '198.51.100.6' },
      body: { text: 'Check this message' },
    },
    res,
  )
  assert.equal(res.statusCode, 503)

  if (prevVercel === undefined) delete process.env.VERCEL
  else process.env.VERCEL = prevVercel
})

test('analyze handler falls back to gemini-3.5-flash-lite and returns 500 if both fail', async () => {
  const calledModels = []
  const res = createMockRes()
  await analyzeHandler(
    {
      method: 'POST',
      headers: { 'x-real-ip': '198.51.100.7' },
      body: { text: 'Check this message' },
    },
    res,
    {
      limiterOverride: createAllowingLimiter(),
      createAiClient: () =>
        createMockAiClient(new Error('Upstream failure with secret details'), (params) => {
          calledModels.push(params.model)
        }),
    },
  )
  assert.deepEqual(calledModels, ['gemini-3.8-flash', 'gemini-3.5-flash-lite'])
  assert.equal(res.statusCode, 500)
  assert.equal(res.body.error, 'Unable to complete analysis right now. Please try again.')
})

test('analyze handler returns 500 on malformed Gemini response', async () => {
  const res = createMockRes()
  await analyzeHandler(
    {
      method: 'POST',
      headers: { 'x-real-ip': '198.51.100.8' },
      body: { text: 'Check this message' },
    },
    res,
    {
      limiterOverride: createAllowingLimiter(),
      createAiClient: () => createMockAiClient('{invalid-json'),
    },
  )
  assert.equal(res.statusCode, 500)
  assert.equal(res.body.error, 'Unable to complete analysis right now. Please try again.')
})

test('analyze handler returns normalized 200 payload matching frontend contract', async () => {
  const res = createMockRes()
  await analyzeHandler(
    {
      method: 'POST',
      headers: { 'x-real-ip': '198.51.100.9' },
      body: { text: 'URGENT KYC at https://bit.ly/test-kyc', language: 'Hindi' },
    },
    res,
    {
      limiterOverride: createAllowingLimiter(),
      createAiClient: () =>
        createMockAiClient(
          JSON.stringify({
            verdict: 'High-Risk',
            riskScore: 120,
            scamType: 'KYC Phishing',
            summary: 'Suspicious KYC link.',
            redFlags: [{ phrase: 'https://bit.ly/test-kyc', reason: 'Shortened URL' }, null],
            whatToDoNext: ['Do not click the link', ''],
            shareableWarning: 'Avoid fake KYC links.',
          }),
        ),
    },
  )
  assert.equal(res.statusCode, 200)
  assert.equal(res.body.verdict, 'High-Risk')
  assert.equal(res.body.riskScore, 100)
  assert.equal(res.body.redFlags.length, 1)
  assert.deepEqual(res.body.whatToDoNext, ['Do not click the link'])
  assert.equal(res.body.detectedSignals.shortenedUrls.length, 1)
})

test('frontend analyzeMessage integrates with API responses, 429, and timeout', async () => {
  const origFetch = globalThis.fetch

  try {
    globalThis.fetch = async (_url, opts) => {
      const parsed = JSON.parse(opts.body)
      assert.equal(parsed.language, 'Malayalam')
      return {
        ok: true,
        status: 200,
        async json() {
          return { verdict: 'Safe', riskScore: 5, summary: 'Looks safe.' }
        },
      }
    }
    const ok = await analyzeMessage({ text: 'Order confirmed', language: 'Malayalam' })
    assert.equal(ok.verdict, 'Safe')

    globalThis.fetch = async () => ({
      ok: false,
      status: 429,
      async json() {
        return { error: 'Too many requests. Please wait a moment and try again.' }
      },
    })
    await assert.rejects(() => analyzeMessage({ text: 'test' }), /Too many requests/)

    globalThis.fetch = (_url, opts) =>
      new Promise((_resolve, reject) => {
        opts.signal.addEventListener('abort', () => {
          const err = new Error('Aborted')
          err.name = 'AbortError'
          reject(err)
        })
      })
    await assert.rejects(() => analyzeMessage({ text: 'slow', timeoutMs: 15 }), /timed out/i)
  } finally {
    globalThis.fetch = origFetch
  }
})
