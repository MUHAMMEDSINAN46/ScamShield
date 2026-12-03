export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed.' })
  }

  const geminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim())
  const rateLimitConfigured = Boolean(
    process.env.UPSTASH_REDIS_REST_URL?.trim() && process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
  )

  return res.status(200).json({
    status: 'ok',
    geminiConfigured,
    rateLimitConfigured,
    timestamp: new Date().toISOString(),
  })
}
