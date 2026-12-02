/**
 * Read an uploaded image and downscale it so it stays small enough for localStorage.
 * Returns a PNG data URL (keeps transparency for logos/signatures).
 */
export function readImageFile(file: File, maxW = 600, maxH = 300): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('Please choose an image file (PNG, JPG, SVG, WebP).'))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read the file.'))
    reader.onload = () => {
      const src = String(reader.result)
      const img = new Image()
      img.onerror = () => reject(new Error('This image could not be loaded.'))
      img.onload = () => {
        const w = img.naturalWidth || maxW
        const h = img.naturalHeight || maxH
        const scale = Math.min(1, maxW / w, maxH / h)
        const canvas = document.createElement('canvas')
        canvas.width = Math.max(1, Math.round(w * scale))
        canvas.height = Math.max(1, Math.round(h * scale))
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          resolve(src)
          return
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/png'))
      }
      img.src = src
    }
    reader.readAsDataURL(file)
  })
}
