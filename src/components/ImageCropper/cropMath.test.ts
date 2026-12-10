import { describe, expect, it } from 'vitest'
import {
  type CropState,
  type Frame,
  MIN_BOX,
  fitScale,
  initialState,
  moveBox,
  movePicture,
  outputSize,
  resizeBox,
  roundRect,
  toFrame,
  zoomTo
} from './cropMath'

// A 1200 × 800 picture in a 432 × 432 frame with 16px kept clear: it shows
// at a third of its size, 400 × 266.7.
const frame: Frame = { nw: 1200, nh: 800, width: 432, height: 432, pad: 16 }

const inside = (f: Frame, s: CropState) => {
  const { crop } = s
  expect(crop.x).toBeGreaterThanOrEqual(-1e-6)
  expect(crop.y).toBeGreaterThanOrEqual(-1e-6)
  expect(crop.x + crop.width).toBeLessThanOrEqual(f.nw + 1e-6)
  expect(crop.y + crop.height).toBeLessThanOrEqual(f.nh + 1e-6)
  const box = toFrame(f, s, crop)
  expect(box.x).toBeGreaterThanOrEqual(f.pad - 1e-6)
  expect(box.y).toBeGreaterThanOrEqual(f.pad - 1e-6)
  expect(box.x + box.width).toBeLessThanOrEqual(f.width - f.pad + 1e-6)
  expect(box.y + box.height).toBeLessThanOrEqual(f.height - f.pad + 1e-6)
}

describe('initialState', () => {
  it('fits the picture and crops the largest square from its middle', () => {
    expect(fitScale(frame)).toBeCloseTo(1 / 3)
    const s = initialState(frame, 1)
    expect(s.zoom).toBe(1)
    expect(s.crop).toEqual({ x: 200, y: 0, width: 800, height: 800 })
  })

  it('keeps the whole picture without an aspect', () => {
    expect(initialState(frame).crop).toEqual({ x: 0, y: 0, width: 1200, height: 800 })
  })

  it('starts from a given crop, zoomed in to fill the frame', () => {
    const s = initialState(frame, 1, { x: 100, y: 100, width: 300, height: 300 })
    expect(s.crop).toEqual({ x: 100, y: 100, width: 300, height: 300 })
    const box = toFrame(frame, s, s.crop)
    expect(box.width).toBeCloseTo(400)
    inside(frame, s)
  })

  it('pulls a crop that runs off the picture back inside it', () => {
    const s = initialState(frame, undefined, { x: 1100, y: -50, width: 400, height: 300 })
    expect(s.crop).toEqual({ x: 800, y: 0, width: 400, height: 300 })
  })
})

describe('movePicture', () => {
  it('moves the picture under the box, so the crop moves the other way', () => {
    const s = zoomTo(frame, initialState(frame, 1), 2, 4)
    const moved = movePicture(frame, s, 30, 0)
    // 30 screen pixels at 2 × ⅓ is 45 picture pixels.
    expect(moved.crop.x).toBeCloseTo(s.crop.x - 45)
    expect(toFrame(frame, moved, moved.crop).x).toBeCloseTo(toFrame(frame, s, s.crop).x)
  })

  it("stops at the picture's edge", () => {
    const s = initialState(frame, 1)
    const moved = movePicture(frame, s, 10_000, 10_000)
    expect(moved.crop.x).toBeCloseTo(0)
    expect(moved.crop.y).toBeCloseTo(0)
    inside(frame, moved)
  })
})

describe('zoomTo', () => {
  it('crops more tightly round the middle of the box when zooming in', () => {
    const s = zoomTo(frame, initialState(frame, 1), 2, 4)
    expect(s.zoom).toBe(2)
    expect(s.crop.width).toBeCloseTo(400)
    expect(s.crop.x + s.crop.width / 2).toBeCloseTo(600)
    expect(s.crop.y + s.crop.height / 2).toBeCloseTo(400)
    inside(frame, s)
  })

  it('stays between 1 and the most it can zoom', () => {
    expect(zoomTo(frame, initialState(frame, 1), 0.2, 4).zoom).toBe(1)
    expect(zoomTo(frame, initialState(frame, 1), 9, 4).zoom).toBe(4)
  })

  it('keeps the point under the pointer still', () => {
    const s = zoomTo(frame, initialState(frame, 1), 2, 4)
    const at = { x: 240, y: 200 }
    const k0 = fitScale(frame) * s.zoom
    const before = { x: (at.x - 216) / k0 + s.cx, y: (at.y - 216) / k0 + s.cy }
    const z = zoomTo(frame, s, 2.5, 4, at)
    const k = fitScale(frame) * z.zoom
    expect((at.x - 216) / k + z.cx).toBeCloseTo(before.x)
    expect((at.y - 216) / k + z.cy).toBeCloseTo(before.y)
    inside(frame, z)
  })

  it('shrinks a box that would be bigger than the picture when zooming out', () => {
    // Zoomed in, the box is made as tall as the frame: taller than the
    // picture will be at zoom 1.
    let s = zoomTo(frame, initialState(frame, 1), 3, 4)
    s = resizeBox(frame, s, 'se', 500, 500, 1)
    s = resizeBox(frame, s, 'nw', -500, -500, 1)
    expect(toFrame(frame, s, s.crop).height).toBeGreaterThan(300)
    const out = zoomTo(frame, s, 1, 4)
    expect(out.crop.height).toBeLessThanOrEqual(800 + 1e-6)
    expect(out.crop.width / out.crop.height).toBeCloseTo(1)
    inside(frame, out)
  })
})

describe('resizeBox', () => {
  const start = initialState(frame, 1)

  it('drags a corner in, keeping the square and the opposite corner', () => {
    const s = resizeBox(frame, start, 'se', -60, -20, 1)
    // The pointer went further across, so the width follows it: 266.7 - 60.
    const box = toFrame(frame, s, s.crop)
    const was = toFrame(frame, start, start.crop)
    expect(box.width).toBeCloseTo(was.width - 60)
    expect(box.height).toBeCloseTo(box.width)
    expect(box.x).toBeCloseTo(was.x)
    expect(box.y).toBeCloseTo(was.y)
  })

  it('drags a side in, shrinking evenly about the middle', () => {
    const s = resizeBox(frame, start, 'w', 40, 0, 1)
    const box = toFrame(frame, s, s.crop)
    const was = toFrame(frame, start, start.crop)
    expect(box.x + box.width).toBeCloseTo(was.x + was.width)
    expect(box.y + box.height / 2).toBeCloseTo(was.y + was.height / 2)
    expect(box.height).toBeCloseTo(box.width)
  })

  it("can't grow past the picture", () => {
    const s = resizeBox(frame, start, 'ne', 500, -500, 1)
    inside(frame, s)
    expect(s.crop.height).toBeCloseTo(800)
  })

  it('never goes below the smallest size', () => {
    const s = resizeBox(frame, start, 'nw', 1000, 1000, 1)
    expect(toFrame(frame, s, s.crop).width).toBeCloseTo(MIN_BOX)
  })

  it('moves sides on their own without an aspect', () => {
    const free = initialState(frame)
    const s = resizeBox(frame, free, 'n', 0, 50)
    const box = toFrame(frame, s, s.crop)
    const was = toFrame(frame, free, free.crop)
    expect(box.width).toBeCloseTo(was.width)
    expect(box.y).toBeCloseTo(was.y + 50)
    inside(frame, s)
  })
})

describe('moveBox', () => {
  it('moves the box over the picture, inside it', () => {
    const small = resizeBox(frame, initialState(frame, 1), 'se', -100, -100, 1)
    const s = moveBox(frame, small, 1000, 0)
    inside(frame, s)
    expect(s.crop.x + s.crop.width).toBeCloseTo(1200)
  })
})

describe('output', () => {
  it('rounds to whole pixels without losing the far edge', () => {
    expect(roundRect({ x: 10.4, y: 0.6, width: 99.4, height: 99.8 })).toEqual({ x: 10, y: 1, width: 100, height: 99 })
  })

  it('makes big crops smaller but never small ones bigger', () => {
    expect(outputSize({ x: 0, y: 0, width: 2000, height: 1000 }, { maxSize: 512 })).toEqual({ width: 512, height: 256 })
    expect(outputSize({ x: 0, y: 0, width: 300, height: 300 }, { maxSize: 512 })).toEqual({ width: 300, height: 300 })
    expect(outputSize({ x: 0, y: 0, width: 300, height: 150 }, { width: 600 })).toEqual({ width: 600, height: 300 })
  })
})
