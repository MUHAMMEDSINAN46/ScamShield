export const ALLOWED_VERDICTS = ['Safe', 'Suspicious', 'High-Risk']

export class AIResponseValidationError extends Error {
  constructor(message) {
    super(message)
    this.name = 'AIResponseValidationError'
  }
}

export function validateAndNormalizeAnalysis(rawText) {
  if (typeof rawText !== 'string' || !rawText.trim()) {
    throw new AIResponseValidationError('Empty AI response.')
  }

  let parsed
  try {
    parsed = JSON.parse(rawText)
  } catch {
    throw new AIResponseValidationError('Malformed JSON in AI response.')
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new AIResponseValidationError('AI response is not a JSON object.')
  }

  const verdict = typeof parsed.verdict === 'string' ? parsed.verdict.trim() : ''
  if (!ALLOWED_VERDICTS.includes(verdict)) {
    throw new AIResponseValidationError('Invalid verdict in AI response.')
  }

  const numericScore = Number(parsed.riskScore)
  if (!Number.isFinite(numericScore)) {
    throw new AIResponseValidationError('Invalid riskScore in AI response.')
  }
  const riskScore = Math.max(0, Math.min(100, Math.round(numericScore)))

  const summary = typeof parsed.summary === 'string' ? parsed.summary.trim() : ''
  if (!summary) {
    throw new AIResponseValidationError('Missing summary in AI response.')
  }

  const scamType = typeof parsed.scamType === 'string' ? parsed.scamType.trim() : ''
  const shareableWarning =
    typeof parsed.shareableWarning === 'string' ? parsed.shareableWarning.trim() : ''

  if (!Array.isArray(parsed.redFlags)) {
    throw new AIResponseValidationError('redFlags must be an array.')
  }
  const redFlags = parsed.redFlags
    .filter(
      (item) =>
        item &&
        typeof item === 'object' &&
        !Array.isArray(item) &&
        typeof item.phrase === 'string' &&
        item.phrase.trim().length > 0 &&
        typeof item.reason === 'string' &&
        item.reason.trim().length > 0,
    )
    .map((item) => ({
      phrase: item.phrase.trim(),
      reason: item.reason.trim(),
    }))

  if (!Array.isArray(parsed.whatToDoNext)) {
    throw new AIResponseValidationError('whatToDoNext must be an array.')
  }
  const whatToDoNext = parsed.whatToDoNext
    .filter((step) => typeof step === 'string' && step.trim().length > 0)
    .map((step) => step.trim())

  return {
    verdict,
    riskScore,
    scamType,
    summary,
    redFlags,
    whatToDoNext,
    shareableWarning,
  }
}
