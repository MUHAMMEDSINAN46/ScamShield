function getFallbackErrorMessage(status) {
  if (status === 400) {
    return 'Please check your message or screenshot and try again.'
  }
  if (status === 413) {
    return 'Image too large. Please upload a screenshot under 4 MB.'
  }
  if (status === 429) {
    return 'Too many requests. Please wait a moment and try again.'
  }
  return 'Unable to complete analysis right now. Please try again.'
}

export async function analyzeMessage({ text, imageBase64, mimeType, language = 'English' }) {
  let response

  try {
    response = await fetch('/api/analyze', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text: text || '',
        imageBase64: imageBase64 || '',
        mimeType: mimeType || undefined,
        language,
      }),
    })
  } catch {
    throw new Error('Network error. Please check your connection and try again.')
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

  return data
}
