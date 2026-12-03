import { GoogleGenAI } from '@google/genai'

export default async function handler(req, res) {
  const apiKey = process.env.GEMINI_API_KEY

  if (apiKey) {
    new GoogleGenAI({ apiKey })
  }

  return res.status(200).json({
    status: 'ok',
    geminiConfigured: Boolean(apiKey),
    timestamp: new Date().toISOString(),
  })
}
