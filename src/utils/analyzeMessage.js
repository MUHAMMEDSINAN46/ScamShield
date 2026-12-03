const DEFAULT_TIMEOUT_MS = 45_000

function getFallbackErrorMessage(status) {
  if (status === 400) {
    return 'Please check your message or screenshot and try again.'
  }
  if (status === 413) {
    return 'Image too large. Please upload a screenshot under 3 MB.'
  }
  if (status === 429) {
    return 'Too many requests. Please wait a moment and try again.'
  }
  if (status === 503) {
    return 'The analysis service is temporarily unavailable. Please try again shortly.'
  }
  return 'Unable to complete analysis right now. Please try again.'
}

export async function analyzeMessage({
  text,
  imageBase64,
  mimeType,
  language = 'English',
  timeoutMs = DEFAULT_TIMEOUT_MS,
  signal,
}) {
  const controller = new AbortController()
  let timedOut = false

  const timeoutId = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)

  function handleExternalAbort() {
    controller.abort()
  }

  if (signal) {
    if (signal.aborted) {
      clearTimeout(timeoutId)
      const abortErr = new Error('Request cancelled.')
      abortErr.name = 'AbortError'
      throw abortErr
    }
    signal.addEventListener('abort', handleExternalAbort, { once: true })
  }

  let response

  try {
    response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        text: text || '',
        imageBase64: imageBase64 || '',
        mimeType: mimeType || undefined,
        language,
      }),
    })
  } catch (err) {
    if (timedOut) {
      throw new Error('The analysis took too long and timed out. Please try again.')
    }
    if (err?.name === 'AbortError') {
      throw err
    }
    throw new Error('Network error. Please check your connection and try again.')
  } finally {
    clearTimeout(timeoutId)
    if (signal) {
      signal.removeEventListener('abort', handleExternalAbort)
    }
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const message = data?.error || getFallbackErrorMessage(response.status)
    throw new Error(message)
  }

  if (!data || typeof data !== 'object') {
    throw new Error('Received an unexpected response from the server. Please try again.')
  }

  return data
}
