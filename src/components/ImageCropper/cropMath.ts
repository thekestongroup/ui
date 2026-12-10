// The geometry behind ImageCropper, kept apart from the component so it can
// be tested on its own.
//
// Everything is stored in the picture's own pixels (its natural size), so
// nothing changes when the frame is resized:
// - `crop`: the part of the picture that's kept;
// - `cx`, `cy`: the point of the picture at the middle of the frame;
// - `zoom`: 1 fits the whole picture in the frame, 2 is twice that.
// The frame (`Frame`) is what's on screen, in CSS pixels, with `pad` kept
// clear round the edge so the crop box's handles can be grabbed.

export interface Rect {
  x: number
  y: number
  width: number
  height: number
}

export interface Frame {
  /** The picture's natural size. */
  nw: number
  nh: number
  /** The frame's size on screen, and the space kept clear inside its edge. */
  width: number
  height: number
  pad: number
}

export interface CropState {
  crop: Rect
  cx: number
  cy: number
  zoom: number
}

export type Handle = 'n' | 's' | 'e' | 'w' | 'ne' | 'nw' | 'se' | 'sw'

/** The smallest the crop box can be on screen, in CSS pixels. */
export const MIN_BOX = 40

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi))

/** Screen pixels per picture pixel at zoom 1: the picture fits in the frame, inside the padding. */
export function fitScale(f: Frame) {
  return Math.min((f.width - 2 * f.pad) / f.nw, (f.height - 2 * f.pad) / f.nh)
}

export function scaleOf(f: Frame, s: CropState) {
  return fitScale(f) * s.zoom
}

/** A rectangle of the picture, where it is in the frame. */
export function toFrame(f: Frame, s: CropState, r: Rect): Rect {
  const k = scaleOf(f, s)
  return {
    x: (r.x - s.cx) * k + f.width / 2,
    y: (r.y - s.cy) * k + f.height / 2,
    width: r.width * k,
    height: r.height * k
  }
}

/** A rectangle of the frame, as the part of the picture under it. */
export function fromFrame(f: Frame, s: CropState, r: Rect): Rect {
  const k = scaleOf(f, s)
  return {
    x: (r.x - f.width / 2) / k + s.cx,
    y: (r.y - f.height / 2) / k + s.cy,
    width: r.width / k,
    height: r.height / k
  }
}

/** The largest rectangle of the given shape (width ÷ height) that fits in `w` × `h`. */
function fit(w: number, h: number, aspect: number) {
  return w / h > aspect ? { width: h * aspect, height: h } : { width: w, height: w / aspect }
}

/**
 * Where to start: the whole picture fits the frame, and the crop is the
 * largest box of the right shape in its middle (the whole picture without
 * `aspect`). With `crop`, that part of the picture, zoomed in to fill the
 * frame as far as the picture allows.
 */
export function initialState(f: Frame, aspect?: number, crop?: Rect): CropState {
  if (crop && crop.width > 0 && crop.height > 0) {
    const c = clampRect(crop, f.nw, f.nh)
    const k0 = fitScale(f)
    const room = fit(f.width - 2 * f.pad, f.height - 2 * f.pad, c.width / c.height)
    const zoom = clamp(room.width / (c.width * k0), 1, Infinity)
    return keepInside(f, { crop: c, cx: c.x + c.width / 2, cy: c.y + c.height / 2, zoom })
  }
  const size = aspect ? fit(f.nw, f.nh, aspect) : { width: f.nw, height: f.nh }
  return {
    crop: { x: (f.nw - size.width) / 2, y: (f.nh - size.height) / 2, ...size },
    cx: f.nw / 2,
    cy: f.nh / 2,
    zoom: 1
  }
}

function clampRect(r: Rect, nw: number, nh: number): Rect {
  const width = Math.min(r.width, nw)
  const height = Math.min(r.height, nh)
  return { x: clamp(r.x, 0, nw - width), y: clamp(r.y, 0, nh - height), width, height }
}

/**
 * Puts the crop back inside the picture by moving the picture (the box stays
 * where it is on screen), and the box back inside the frame by moving the
 * view. Used after every change.
 */
function keepInside(f: Frame, s: CropState): CropState {
  const { crop } = s
  const dx = clamp(crop.x, 0, f.nw - crop.width) - crop.x
  const dy = clamp(crop.y, 0, f.nh - crop.height) - crop.y
  let next: CropState = { ...s, crop: { ...crop, x: crop.x + dx, y: crop.y + dy }, cx: s.cx + dx, cy: s.cy + dy }
  // The box itself must be inside the frame's padding.
  const box = toFrame(f, next, next.crop)
  const k = scaleOf(f, next)
  const ox = box.x < f.pad ? box.x - f.pad : Math.max(box.x + box.width - (f.width - f.pad), 0)
  const oy = box.y < f.pad ? box.y - f.pad : Math.max(box.y + box.height - (f.height - f.pad), 0)
  if (ox || oy) next = { ...next, cx: next.cx + ox / k, cy: next.cy + oy / k }
  return next
}

/** Moves the picture by `dx`, `dy` screen pixels under a crop box that stays still. */
export function movePicture(f: Frame, s: CropState, dx: number, dy: number): CropState {
  const k = scaleOf(f, s)
  const ax = dx / k
  const ay = dy / k
  return keepInside(f, {
    ...s,
    crop: { ...s.crop, x: s.crop.x - ax, y: s.crop.y - ay },
    cx: s.cx - ax,
    cy: s.cy - ay
  })
}

/**
 * Zooms to `zoom`, keeping the point of the picture at `anchor` (a point in
 * the frame; the middle of the crop box if left out) where it is. The crop
 * box stays where it is on screen, so zooming in crops more tightly. Zooming
 * out until the box is bigger than the picture shrinks the box to fit.
 */
export function zoomTo(
  f: Frame,
  s: CropState,
  zoom: number,
  maxZoom: number,
  anchor?: { x: number; y: number }
): CropState {
  const z = clamp(zoom, 1, maxZoom)
  let box = toFrame(f, s, s.crop)
  const at = anchor ?? { x: box.x + box.width / 2, y: box.y + box.height / 2 }
  const k = scaleOf(f, s)
  const k2 = fitScale(f) * z
  // The picture point under the anchor stays under it.
  const ax = (at.x - f.width / 2) / k + s.cx
  const ay = (at.y - f.height / 2) / k + s.cy
  const next: CropState = { ...s, zoom: z, cx: ax - (at.x - f.width / 2) / k2, cy: ay - (at.y - f.height / 2) / k2 }
  // Too big for the picture at this zoom: shrink the box round its middle.
  const shrink = Math.min(1, (f.nw * k2) / box.width, (f.nh * k2) / box.height)
  if (shrink < 1) {
    const w = box.width * shrink
    const h = box.height * shrink
    box = { x: box.x + (box.width - w) / 2, y: box.y + (box.height - h) / 2, width: w, height: h }
  }
  return keepInside(f, { ...next, crop: fromFrame(f, next, box) })
}

/**
 * Drags one of the crop box's edges or corners by `dx`, `dy` screen pixels.
 * The box stays inside the picture and the frame, and no smaller than
 * `MIN_BOX`. With `aspect`, it keeps its shape: a corner keeps the opposite
 * corner still; an edge keeps the opposite edge still and grows or shrinks
 * evenly either side.
 */
export function resizeBox(
  f: Frame,
  s: CropState,
  handle: Handle,
  dx: number,
  dy: number,
  aspect?: number
): CropState {
  const box = toFrame(f, s, s.crop)
  const img = toFrame(f, s, { x: 0, y: 0, width: f.nw, height: f.nh })
  // Where the box may go: inside the picture and inside the frame's padding.
  const lim = {
    left: Math.max(img.x, f.pad),
    top: Math.max(img.y, f.pad),
    right: Math.min(img.x + img.width, f.width - f.pad),
    bottom: Math.min(img.y + img.height, f.height - f.pad)
  }
  let left = box.x
  let top = box.y
  let right = box.x + box.width
  let bottom = box.y + box.height
  const west = handle.includes('w')
  const east = handle.includes('e')
  const north = handle.includes('n')
  const south = handle.includes('s')
  // Never smaller than MIN_BOX, unless it already is (a tiny picture).
  const minW = Math.min(MIN_BOX, box.width)
  const minH = Math.min(MIN_BOX, box.height)

  if (!aspect) {
    if (west) left = clamp(left + dx, lim.left, right - minW)
    if (east) right = clamp(right + dx, left + minW, lim.right)
    if (north) top = clamp(top + dy, lim.top, bottom - minH)
    if (south) bottom = clamp(bottom + dy, top + minH, lim.bottom)
  } else {
    const min = Math.max(minW, minH * aspect)
    let width: number
    let max: number
    if ((west || east) && (north || south)) {
      // A corner: the opposite corner stays put. Follow whichever way the
      // pointer has moved further.
      const ax = east ? left : right
      const ay = south ? top : bottom
      const w1 = box.width + (east ? dx : -dx)
      const w2 = (box.height + (south ? dy : -dy)) * aspect
      width = Math.abs(w1 - box.width) >= Math.abs(w2 - box.width) ? w1 : w2
      const roomX = east ? lim.right - ax : ax - lim.left
      const roomY = south ? lim.bottom - ay : ay - lim.top
      max = Math.min(roomX, roomY * aspect)
      width = clamp(width, Math.min(min, max), max)
      const height = width / aspect
      left = east ? ax : ax - width
      right = left + width
      top = south ? ay : ay - height
      bottom = top + height
    } else if (west || east) {
      // A side: the opposite side stays put; the height changes evenly
      // above and below the middle.
      const ax = east ? left : right
      const my = (top + bottom) / 2
      width = box.width + (east ? dx : -dx)
      const roomX = east ? lim.right - ax : ax - lim.left
      max = Math.min(roomX, 2 * Math.min(my - lim.top, lim.bottom - my) * aspect)
      width = clamp(width, Math.min(min, max), max)
      left = east ? ax : ax - width
      right = left + width
      top = my - width / aspect / 2
      bottom = my + width / aspect / 2
    } else {
      // Top or bottom: likewise, with the width changing evenly either side.
      const ay = south ? top : bottom
      const mx = (left + right) / 2
      let height = box.height + (south ? dy : -dy)
      const roomY = south ? lim.bottom - ay : ay - lim.top
      const maxH = Math.min(roomY, (2 * Math.min(mx - lim.left, lim.right - mx)) / aspect)
      height = clamp(height, Math.min(min / aspect, maxH), maxH)
      top = south ? ay : ay - height
      bottom = top + height
      left = mx - (height * aspect) / 2
      right = mx + (height * aspect) / 2
    }
  }
  const crop = fromFrame(f, s, { x: left, y: top, width: right - left, height: bottom - top })
  return { ...s, crop: clampRect(crop, f.nw, f.nh) }
}

/** Moves the crop box by `dx`, `dy` screen pixels over a picture that stays still. */
export function moveBox(f: Frame, s: CropState, dx: number, dy: number): CropState {
  const box = toFrame(f, s, s.crop)
  const img = toFrame(f, s, { x: 0, y: 0, width: f.nw, height: f.nh })
  const minX = Math.max(img.x, f.pad)
  const minY = Math.max(img.y, f.pad)
  const maxX = Math.min(img.x + img.width, f.width - f.pad) - box.width
  const maxY = Math.min(img.y + img.height, f.height - f.pad) - box.height
  const moved = { ...box, x: clamp(box.x + dx, minX, maxX), y: clamp(box.y + dy, minY, maxY) }
  return { ...s, crop: clampRect(fromFrame(f, s, moved), f.nw, f.nh) }
}

/** The crop in whole pixels, as it's given out. */
export function roundRect(r: Rect): Rect {
  const x = Math.round(r.x)
  const y = Math.round(r.y)
  return { x, y, width: Math.max(1, Math.round(r.x + r.width) - x), height: Math.max(1, Math.round(r.y + r.height) - y) }
}

/**
 * The size to draw the crop at: its own size, made smaller (never bigger)
 * to fit `maxSize` on its longer side, or exactly `width` / `height` if given.
 */
export function outputSize(crop: Rect, options: { width?: number; height?: number; maxSize?: number } = {}) {
  const ratio = crop.width / crop.height
  if (options.width && options.height) return { width: Math.round(options.width), height: Math.round(options.height) }
  if (options.width) return { width: Math.round(options.width), height: Math.max(1, Math.round(options.width / ratio)) }
  if (options.height) return { width: Math.max(1, Math.round(options.height * ratio)), height: Math.round(options.height) }
  const k = options.maxSize ? Math.min(1, options.maxSize / Math.max(crop.width, crop.height)) : 1
  return { width: Math.max(1, Math.round(crop.width * k)), height: Math.max(1, Math.round(crop.height * k)) }
}
