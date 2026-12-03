export function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error('No file provided.'))
      return
    }

    const reader = new FileReader()

    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : ''
      const commaIndex = dataUrl.indexOf(',')
      const imageBase64 = commaIndex >= 0 ? dataUrl.slice(commaIndex + 1) : dataUrl
      resolve({
        imageBase64,
        mimeType: file.type || 'image/jpeg',
      })
    }

    reader.onerror = () => {
      reject(new Error('Unable to read the selected image file.'))
    }

    reader.readAsDataURL(file)
  })
}
