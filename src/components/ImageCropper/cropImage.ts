import { type Rect, outputSize } from './cropMath'

export interface CropImageOptions {
  /** Draw it exactly this wide (and as tall as keeps its shape, unless `height` is given too). */
  width?: number
  /** Draw it exactly this tall. */
  height?: number
  /** Make it smaller (never bigger) so its longer side is at most this, e.g. 512 for a profile picture. */
  maxSize?: number
  /**
   * A colour behind see-through parts. JPEG can't be see-through, so `toBlob`
   * uses white for it unless you give one.
   */
  background?: string
}

export interface CropBlobOptions extends CropImageOptions {
  /** The file type, e.g. `image/png` (the default), `image/jpeg` or `image/webp`. */
  type?: string
  /** For JPEG and WebP, from 0 to 1. The browser's default if left out. */
  quality?: number
}

/**
 * Draws part of a picture onto a new canvas: `crop` is in the picture's own
 * pixels, as ImageCropper gives it. The picture must be loaded, and from
 * the same site (or served with CORS and loaded with `crossorigin`), or the
 * canvas can't be read.
 */
export function cropImage(
  image: CanvasImageSource & { naturalWidth?: number },
  crop: Rect,
  options: CropImageOptions = {}
): HTMLCanvasElement {
  const size = outputSize(crop, options)
  const canvas = document.createElement('canvas')
  canvas.width = size.width
  canvas.height = size.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('This browser can’t draw on a canvas.')
  if (options.background) {
    ctx.fillStyle = options.background
    ctx.fillRect(0, 0, size.width, size.height)
  }
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(image, crop.x, crop.y, crop.width, crop.height, 0, 0, size.width, size.height)
  return canvas
}

/** A canvas as a file, e.g. to upload. */
export function canvasToBlob(canvas: HTMLCanvasElement, type = 'image/png', quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Couldn’t make the picture.'))), type, quality)
  )
}
