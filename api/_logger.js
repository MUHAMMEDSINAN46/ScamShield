export function logEvent(level, event, meta = {}) {
  const entry = {
    timestamp: new Date().toISOString(),
    level,
    event,
    ...meta,
  }

  const line = JSON.stringify(entry)
  if (level === 'error') {
    console.error(line)
  } else if (level === 'warn') {
    console.warn(line)
  } else {
    console.info(line)
  }
}

export function getSafeErrorMeta(error) {
  if (!error || typeof error !== 'object') {
    return { errorName: 'UnknownError' }
  }

  const meta = {
    errorName: typeof error.name === 'string' ? error.name : 'Error',
  }

  if (typeof error.status === 'number') {
    meta.status = error.status
  } else if (typeof error.code === 'number' || typeof error.code === 'string') {
    meta.code = error.code
  }

  return meta
}
