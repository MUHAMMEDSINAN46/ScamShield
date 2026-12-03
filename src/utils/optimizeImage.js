import { fileToBase64 } from './fileToBase64'

export const MAX_RAW_IMAGE_BYTES = 10 * 1024 * 1024
export const MAX_UPLOAD_IMAGE_BYTES = 3 * 1024 * 1024
export const SKIP_COMPRESSION_BYTES = 800 * 1024
export const TARGET_OPTIMIZED_BYTES = 2.4 * 1024 * 1024
export const ALLOWED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp']

const MAX_DIMENSION = 1800
const FALLBACK_DIMENSION = 1400
const QUALITY_STEPS = [0.85, 0.75, 0.65]

function loadImageElement(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file)
    const img = new Image()

    img.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(img)
    }

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Unable to decode the selected image.'))
    }

    img.src = objectUrl
  })
}

function canvasToBlob(canvas, mimeType, quality) {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        resolve(blob)
      },
      mimeType,
      quality,
    )
  })
}

function getScaledDimensions(width, height, maxDim) {
  if (width <= maxDim && height <= maxDim) {
    return { width, height }
  }
  const scale = maxDim / Math.max(width, height)
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

export async function optimizeImageFile(file) {
  if (!file) {
    throw new Error('No file provided.')
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type)) {
    throw new Error('Unsupported file type. Please upload a JPEG, PNG, or WebP screenshot.')
  }

  if (file.size > MAX_RAW_IMAGE_BYTES) {
    throw new Error('Image is too large. Please select a screenshot under 10 MB.')
  }

  if (file.size <= SKIP_COMPRESSION_BYTES) {
    const { imageBase64, mimeType } = await fileToBase64(file)
    return {
      blob: file,
      imageBase64,
      mimeType,
      originalSize: file.size,
      optimizedSize: file.size,
      wasCompressed: false,
    }
  }

  let img
  try {
    img = await loadImageElement(file)
  } catch {
    if (file.size <= MAX_UPLOAD_IMAGE_BYTES) {
      const { imageBase64, mimeType } = await fileToBase64(file)
      return {
        blob: file,
        imageBase64,
        mimeType,
        originalSize: file.size,
        optimizedSize: file.size,
        wasCompressed: false,
      }
    }
    throw new Error('Unable to process this image. Please try another JPEG, PNG, or WebP screenshot.')
  }

  const naturalWidth = img.naturalWidth || img.width
  const naturalHeight = img.naturalHeight || img.height
  if (!naturalWidth || !naturalHeight) {
    throw new Error('Invalid image dimensions. Please try another screenshot.')
  }

  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('Image compression is not supported in this browser.')
  }

  const outputMime = file.type === 'image/png' ? 'image/webp' : file.type
  let bestBlob = null

  try {
    for (const maxDim of [MAX_DIMENSION, FALLBACK_DIMENSION]) {
      const { width, height } = getScaledDimensions(naturalWidth, naturalHeight, maxDim)
      canvas.width = width
      canvas.height = height
      ctx.clearRect(0, 0, width, height)
      ctx.drawImage(img, 0, 0, width, height)

      for (const quality of QUALITY_STEPS) {
        let blob = await canvasToBlob(canvas, outputMime, quality)
        if (!blob && outputMime !== 'image/jpeg') {
          blob = await canvasToBlob(canvas, 'image/jpeg', quality)
        }
        if (blob && (!bestBlob || blob.size < bestBlob.size)) {
          bestBlob = blob
        }
        if (blob && blob.size <= TARGET_OPTIMIZED_BYTES) {
          break
        }
      }

      if (bestBlob && bestBlob.size <= TARGET_OPTIMIZED_BYTES) {
        break
      }
    }
  } finally {
    canvas.width = 0
    canvas.height = 0
  }

  const finalBlob = bestBlob && bestBlob.size < file.size ? bestBlob : file
  if (finalBlob.size > MAX_UPLOAD_IMAGE_BYTES) {
    throw new Error('Screenshot is still too large after optimization. Please upload a smaller image.')
  }

  const { imageBase64, mimeType } = await fileToBase64(finalBlob)
  return {
    blob: finalBlob,
    imageBase64,
    mimeType: finalBlob.type || mimeType,
    originalSize: file.size,
    optimizedSize: finalBlob.size,
    wasCompressed: finalBlob !== file,
  }
}
