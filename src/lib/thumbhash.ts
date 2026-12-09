/**
 * ThumbHash (https://evanw.github.io/thumbhash/, by Evan Wallace, MIT): a
 * picture as about 25 bytes, from which a very blurry version of it is
 * drawn while it loads. Servers make the hash; this draws it.
 */

/** Its bytes, from base64 (or base64url). Undefined if it isn't one. */
export function thumbHashBytes(base64: string): Uint8Array | undefined {
  try {
    const bin = atob(base64.replace(/-/g, '+').replace(/_/g, '/'))
    if (bin.length < 5) return undefined
    return Uint8Array.from(bin, (c) => c.charCodeAt(0))
  } catch {
    return undefined
  }
}

/** Roughly the picture's width ÷ height. */
export function thumbHashRatio(hash: Uint8Array): number {
  const header = hash[3]
  const hasAlpha = hash[2] & 0x80
  const isLandscape = hash[4] & 0x80
  const lx = isLandscape ? (hasAlpha ? 5 : 7) : header & 7
  const ly = isLandscape ? header & 7 : hasAlpha ? 5 : 7
  return lx / ly
}

/** The blurry picture: up to 32 × 32 pixels, RGBA. */
export function thumbHashToRGBA(hash: Uint8Array): { w: number; h: number; rgba: Uint8ClampedArray<ArrayBuffer> } {
  const { PI, min, max, cos, round } = Math
  const header24 = hash[0] | (hash[1] << 8) | (hash[2] << 16)
  const header16 = hash[3] | (hash[4] << 8)
  const lDc = (header24 & 63) / 63
  const pDc = ((header24 >> 6) & 63) / 31.5 - 1
  const qDc = ((header24 >> 12) & 63) / 31.5 - 1
  const lScale = ((header24 >> 18) & 31) / 31
  const hasAlpha = header24 >> 23
  const pScale = ((header16 >> 3) & 63) / 63
  const qScale = ((header16 >> 9) & 63) / 63
  const isLandscape = header16 >> 15
  const lx = max(3, isLandscape ? (hasAlpha ? 5 : 7) : header16 & 7)
  const ly = max(3, isLandscape ? header16 & 7 : hasAlpha ? 5 : 7)
  const aDc = hasAlpha ? (hash[5] & 15) / 15 : 1
  const aScale = (hash[5] >> 4) / 15
  const acStart = hasAlpha ? 6 : 5
  let acIndex = 0
  const channel = (nx: number, ny: number, scale: number) => {
    const ac: number[] = []
    for (let cy = 0; cy < ny; cy++)
      for (let cx = cy ? 0 : 1; cx * ny < nx * (ny - cy); cx++)
        ac.push((((hash[acStart + (acIndex >> 1)] >> ((acIndex++ & 1) << 2)) & 15) / 7.5 - 1) * scale)
    return ac
  }
  const lAc = channel(lx, ly, lScale)
  const pAc = channel(3, 3, pScale * 1.25)
  const qAc = channel(3, 3, qScale * 1.25)
  const aAc = hasAlpha ? channel(5, 5, aScale) : []
  const ratio = thumbHashRatio(hash)
  const w = round(ratio > 1 ? 32 : 32 * ratio)
  const h = round(ratio > 1 ? 32 / ratio : 32)
  const rgba = new Uint8ClampedArray(new ArrayBuffer(w * h * 4))
  const fx: number[] = []
  const fy: number[] = []
  for (let y = 0, i = 0; y < h; y++) {
    for (let x = 0; x < w; x++, i += 4) {
      let l = lDc
      let p = pDc
      let q = qDc
      let a = aDc
      for (let cx = 0, n = max(lx, hasAlpha ? 5 : 3); cx < n; cx++) fx[cx] = cos((PI / w) * (x + 0.5) * cx)
      for (let cy = 0, n = max(ly, hasAlpha ? 5 : 3); cy < n; cy++) fy[cy] = cos((PI / h) * (y + 0.5) * cy)
      for (let cy = 0, j = 0; cy < ly; cy++)
        for (let cx = cy ? 0 : 1, fy2 = fy[cy] * 2; cx * ly < lx * (ly - cy); cx++, j++) l += lAc[j] * fx[cx] * fy2
      for (let cy = 0, j = 0; cy < 3; cy++)
        for (let cx = cy ? 0 : 1, fy2 = fy[cy] * 2; cx < 3 - cy; cx++, j++) {
          const f = fx[cx] * fy2
          p += pAc[j] * f
          q += qAc[j] * f
        }
      if (hasAlpha)
        for (let cy = 0, j = 0; cy < 5; cy++)
          for (let cx = cy ? 0 : 1, fy2 = fy[cy] * 2; cx < 5 - cy; cx++, j++) a += aAc[j] * fx[cx] * fy2
      const b = l - (2 / 3) * p
      const r = (3 * l - b + q) / 2
      const g = r - q
      rgba[i] = max(0, 255 * min(1, r))
      rgba[i + 1] = max(0, 255 * min(1, g))
      rgba[i + 2] = max(0, 255 * min(1, b))
      rgba[i + 3] = max(0, 255 * min(1, a))
    }
  }
  return { w, h, rgba }
}

const urls = new Map<string, string>()

/**
 * The blurry picture as a PNG data URL, for an <img> or a background.
 * Undefined if it isn't a ThumbHash, or there's no canvas (on the server).
 * Kept, so each hash is only drawn once.
 */
export function thumbHashToDataURL(base64: string): string | undefined {
  const known = urls.get(base64)
  if (known) return known
  const hash = thumbHashBytes(base64)
  if (!hash || typeof document === 'undefined') return undefined
  try {
    const { w, h, rgba } = thumbHashToRGBA(hash)
    const canvas = document.createElement('canvas')
    canvas.width = w
    canvas.height = h
    const ctx = canvas.getContext('2d')
    if (!ctx) return undefined
    ctx.putImageData(new ImageData(rgba, w, h), 0, 0)
    const url = canvas.toDataURL()
    if (urls.size > 500) urls.clear()
    urls.set(base64, url)
    return url
  } catch {
    return undefined
  }
}
