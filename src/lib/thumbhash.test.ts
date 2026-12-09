import { describe, expect, it } from 'vitest'
import { thumbHashBytes, thumbHashRatio, thumbHashToRGBA } from './thumbhash'

// Made by Keston Social's server (Go) from a square photo of a coastline.
const coastline = '3AcKLwqMeXh/h3dneHh4h3h2VweJhJAI'

describe('thumbhash', () => {
  it('reads base64 and base64url, and turns down what isn’t', () => {
    expect(thumbHashBytes(coastline)?.length).toBe(24)
    expect(thumbHashBytes(coastline.replace(/\+/g, '-').replace(/\//g, '_'))).toEqual(thumbHashBytes(coastline))
    expect(thumbHashBytes('nope!')).toBeUndefined()
    expect(thumbHashBytes('')).toBeUndefined()
  })

  it('draws it at its shape, up to 32px', () => {
    const hash = thumbHashBytes(coastline)!
    expect(thumbHashRatio(hash)).toBe(1)
    const { w, h, rgba } = thumbHashToRGBA(hash)
    expect([w, h]).toEqual([32, 32])
    expect(rgba.length).toBe(32 * 32 * 4)
    // Sky and sea at the top (more blue than red); hillside at the bottom (more red than blue).
    const at = (x: number, y: number) => rgba.slice((y * w + x) * 4, (y * w + x) * 4 + 4)
    const top = at(16, 2)
    const bottom = at(28, 30)
    expect(top[2]).toBeGreaterThan(top[0])
    expect(bottom[0]).toBeGreaterThan(bottom[2])
    expect(top[3]).toBe(255)
  })
})
