<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, onBeforeUnmount, ref, shallowRef, useId, watch, type HTMLAttributes } from 'vue'
import { RotateCcw, ZoomIn, ZoomOut } from '@lucide/vue'
import { cn } from '../../lib/cn'
import Button from '../Button/Button.vue'
import Spinner from '../Spinner/Spinner.vue'
import {
  type CropState,
  type Frame,
  type Handle,
  type Rect,
  initialState,
  moveBox,
  movePicture,
  resizeBox,
  roundRect,
  toFrame,
  zoomTo
} from './cropMath'
import { type CropBlobOptions, type CropImageOptions, canvasToBlob, cropImage } from './cropImage'

/**
 * Lets someone choose the part of a picture to keep before it's uploaded,
 * such as a profile picture: drag the picture to move it, zoom to make it
 * bigger, and drag the crop box's edges and corners to crop.
 *
 * Lock the shape with `aspect` (1 for a square). With `overlay="circle"` a
 * circle shows how a round picture (an Avatar) will look: the corners
 * outside it are darkened a little.
 *
 * `v-model:crop` is the part kept, in the picture's own pixels. To get the
 * cropped picture, call `toBlob()` (a file to upload) or `getCanvas()` on
 * the component.
 */
export interface ImageCropperProps {
  /** The picture's address, e.g. `URL.createObjectURL(file)` for a file someone has chosen. */
  src: string
  /** Keep the crop this shape: width ÷ height, e.g. `1` for a square or `16 / 9`. Free if left out. */
  aspect?: number
  /** `circle`: show a circle in the crop box, for pictures shown round. Use with `aspect` 1. */
  overlay?: 'none' | 'circle'
  /** What it's for, e.g. "Crop your profile picture". Its accessible name; not shown. Default "Crop picture". */
  label?: string
  /** How far it can zoom in: 4 is four times as big as fitting the frame. */
  maxZoom?: number
  /** For a picture from another site that allows it (CORS): needed to read the cropped picture. */
  crossorigin?: '' | 'anonymous' | 'use-credentials'
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<ImageCropperProps>(), {
  overlay: 'none',
  maxZoom: 4
})

/**
 * The part of the picture that's kept, in the picture's own pixels (whole
 * numbers). Set it to start from an earlier crop.
 */
const crop = defineModel<Rect | undefined>('crop')

const emit = defineEmits<{
  /** The picture has loaded: its own size. */
  load: [size: { width: number; height: number }]
  /** The picture couldn't be loaded. */
  error: []
}>()

const { t, locale } = useI18n()
const id = useId()

// Space kept clear inside the frame's edge, so the handles can be grabbed.
const PAD = 16
// Keys move the picture or box this far, or further with Shift.
const STEP = 10
const BIG_STEP = 50
const ZOOM_STEP = 0.1

const frameEl = ref<HTMLElement>()
const img = ref<HTMLImageElement>()
const size = ref({ width: 0, height: 0 })
const natural = ref<{ width: number; height: number }>()
const failed = ref(false)
const state = shallowRef<CropState>()

// The frame keeps the crop's shape (within reason), so a square crop gets a square frame.
const frameAspect = computed(() => Math.min(Math.max(props.aspect ?? 4 / 3, 3 / 4), 16 / 9))

const frame = computed<Frame | undefined>(() =>
  natural.value && size.value.width > 0
    ? { nw: natural.value.width, nh: natural.value.height, width: size.value.width, height: size.value.height, pad: PAD }
    : undefined
)

// ── Setting up ──────────────────────────────────────────────────────────────
let resize: ResizeObserver | undefined
watch(frameEl, (el) => {
  resize?.disconnect()
  if (!el || typeof ResizeObserver === 'undefined') return
  resize ??= new ResizeObserver(([e]) => {
    if (e) size.value = { width: e.contentRect.width, height: e.contentRect.height }
  })
  resize.observe(el)
})
onBeforeUnmount(() => resize?.disconnect())

function onLoad() {
  const el = img.value
  if (!el) return
  failed.value = false
  natural.value = { width: el.naturalWidth, height: el.naturalHeight }
  emit('load', { ...natural.value })
}
function onError() {
  failed.value = true
  natural.value = undefined
  state.value = undefined
  emit('error')
}

watch(
  () => props.src,
  () => {
    natural.value = undefined
    state.value = undefined
    failed.value = false
  }
)

// Start once both the picture and the frame are measured, and again when the
// picture or shape changes. The frame being resized keeps the crop.
let lastSent: string | undefined
function start(from?: Rect) {
  const f = frame.value
  if (!f) return
  state.value = initialState(f, props.aspect, from)
}
watch(
  () => [frame.value?.nw, frame.value?.nh, !!frame.value] as const,
  ([, , ready]) => ready && start(crop.value)
)
watch(
  () => props.aspect,
  () => start()
)

// Send the crop out as it changes, in whole pixels.
watch(state, (s) => {
  if (!s) return
  const r = roundRect(s.crop)
  const key = JSON.stringify(r)
  if (key === lastSent) return
  lastSent = key
  crop.value = r
})
// A crop set from outside (not one we sent): start from it.
watch(crop, (r) => {
  if (r && JSON.stringify(r) !== lastSent && frame.value) start(r)
})

// ── Where things are ────────────────────────────────────────────────────────
const imageRect = computed(() => {
  const f = frame.value
  const s = state.value
  return f && s ? toFrame(f, s, { x: 0, y: 0, width: f.nw, height: f.nh }) : undefined
})
const boxRect = computed(() => {
  const f = frame.value
  const s = state.value
  return f && s ? toFrame(f, s, s.crop) : undefined
})
const px = (r: Rect) => ({ left: `${r.x}px`, top: `${r.y}px`, width: `${r.width}px`, height: `${r.height}px` })

const zoom = computed(() => state.value?.zoom ?? 1)
const percent = (z: number) => new Intl.NumberFormat(locale.value, { style: 'percent', maximumFractionDigits: 0 }).format(z)

// ── Changing it ─────────────────────────────────────────────────────────────
function apply(change: (f: Frame, s: CropState) => CropState) {
  const f = frame.value
  const s = state.value
  if (f && s) state.value = change(f, s)
}
function setZoom(z: number, anchor?: { x: number; y: number }) {
  apply((f, s) => zoomTo(f, s, z, props.maxZoom, anchor))
}
/** Back to the start: the whole picture, and the largest crop of the right shape. */
function reset() {
  start()
  announce()
}

// What's changed, said by screen readers after keys (not while dragging).
const spoken = ref('')
let speakTimer: ReturnType<typeof setTimeout> | undefined
function announce() {
  clearTimeout(speakTimer)
  speakTimer = setTimeout(() => {
    const r = crop.value
    if (r) spoken.value = t('ui.imageCropper.status', { width: r.width, height: r.height, zoom: percent(zoom.value) })
  }, 400)
}
onBeforeUnmount(() => clearTimeout(speakTimer))

// ── Pointer and touch ───────────────────────────────────────────────────────
// One pointer on the picture moves it; one on an edge or corner crops; two
// pinch to zoom (and move). Each gesture works from where it started, so
// stopping at an edge doesn't drift.
type Gesture =
  | { kind: 'move'; from: CropState; x: number; y: number }
  | { kind: 'resize'; from: CropState; handle: Handle; x: number; y: number }
  | { kind: 'pinch'; from: CropState; distance: number; mid: { x: number; y: number } }
const pointers = new Map<number, { x: number; y: number }>()
const gesture = shallowRef<Gesture>()

function local(event: PointerEvent | WheelEvent) {
  const r = frameEl.value!.getBoundingClientRect()
  return { x: event.clientX - r.left, y: event.clientY - r.top }
}
function pinchOf() {
  const [a, b] = [...pointers.values()]
  return { distance: Math.hypot(b!.x - a!.x, b!.y - a!.y) || 1, mid: { x: (a!.x + b!.x) / 2, y: (a!.y + b!.y) / 2 } }
}
// Begins again from now, e.g. when a second finger lands or one lifts.
function regroup(handle?: Handle) {
  const s = state.value
  if (!s) return
  if (pointers.size >= 2) {
    gesture.value = { kind: 'pinch', from: s, ...pinchOf() }
  } else if (pointers.size === 1) {
    const [p] = [...pointers.values()]
    gesture.value = handle
      ? { kind: 'resize', from: s, handle, x: p!.x, y: p!.y }
      : { kind: 'move', from: s, x: p!.x, y: p!.y }
  } else {
    gesture.value = undefined
  }
}

function onPointerdown(event: PointerEvent) {
  if (!state.value || (event.pointerType === 'mouse' && event.button !== 0)) return
  event.preventDefault()
  frameEl.value?.setPointerCapture(event.pointerId)
  pointers.set(event.pointerId, local(event))
  const handle = (event.target as HTMLElement).closest<HTMLElement>('[data-handle]')?.dataset.handle as Handle | undefined
  regroup(pointers.size === 1 ? handle : undefined)
}
function onPointermove(event: PointerEvent) {
  if (!pointers.has(event.pointerId)) return
  const p = local(event)
  pointers.set(event.pointerId, p)
  const g = gesture.value
  const f = frame.value
  if (!g || !f) return
  if (g.kind === 'move') state.value = movePicture(f, g.from, p.x - g.x, p.y - g.y)
  else if (g.kind === 'resize') state.value = resizeBox(f, g.from, g.handle, p.x - g.x, p.y - g.y, props.aspect)
  else if (pointers.size >= 2) {
    const now = pinchOf()
    const zoomed = zoomTo(f, g.from, g.from.zoom * (now.distance / g.distance), props.maxZoom, g.mid)
    state.value = movePicture(f, zoomed, now.mid.x - g.mid.x, now.mid.y - g.mid.y)
  }
}
function onPointerup(event: PointerEvent) {
  if (!pointers.delete(event.pointerId)) return
  if (frameEl.value?.hasPointerCapture(event.pointerId)) frameEl.value.releasePointerCapture(event.pointerId)
  regroup()
}

// The wheel and trackpad pinch zoom round the pointer.
function onWheel(event: WheelEvent) {
  if (!state.value) return
  event.preventDefault()
  const k = event.ctrlKey ? 0.01 : 0.002
  setZoom(zoom.value * Math.exp(-event.deltaY * k), local(event))
}

// ── Keyboard ────────────────────────────────────────────────────────────────
function arrow(event: KeyboardEvent) {
  const step = event.shiftKey ? BIG_STEP : STEP
  const d: Record<string, [number, number]> = {
    ArrowLeft: [-step, 0],
    ArrowRight: [step, 0],
    ArrowUp: [0, -step],
    ArrowDown: [0, step]
  }
  return d[event.key]
}
// On the picture: arrows move it, + and − zoom.
function onFrameKeydown(event: KeyboardEvent) {
  if (!state.value) return
  const d = arrow(event)
  if (d) apply((f, s) => movePicture(f, s, d[0], d[1]))
  else if (event.key === '+' || event.key === '=') setZoom(zoom.value + ZOOM_STEP)
  else if (event.key === '-' || event.key === '_') setZoom(zoom.value - ZOOM_STEP)
  else return
  event.preventDefault()
  announce()
}
// On the crop box: arrows move it; with Shift, they change its size (right
// and down bigger, left and up smaller), keeping its middle.
function onBoxKeydown(event: KeyboardEvent) {
  if (!state.value) return
  const d = arrow({ key: event.key, shiftKey: false } as KeyboardEvent)
  if (!d) return
  event.preventDefault()
  event.stopPropagation()
  if (event.shiftKey) {
    const grow = d[0] + d[1]
    apply((f, s) => {
      const before = toFrame(f, s, s.crop)
      const resized = resizeBox(f, s, 'se', grow, grow, props.aspect)
      const after = toFrame(f, resized, resized.crop)
      return moveBox(f, resized, (before.width - after.width) / 2, (before.height - after.height) / 2)
    })
  } else {
    apply((f, s) => moveBox(f, s, d[0], d[1]))
  }
  announce()
}

// The zoom slider.
const slider = ref<HTMLElement>()
const sliding = ref(false)
const zoomFraction = computed(() => (zoom.value - 1) / (props.maxZoom - 1 || 1))
function onSliderKeydown(event: KeyboardEvent) {
  const keys: Record<string, number> = {
    ArrowRight: zoom.value + ZOOM_STEP,
    ArrowUp: zoom.value + ZOOM_STEP,
    ArrowLeft: zoom.value - ZOOM_STEP,
    ArrowDown: zoom.value - ZOOM_STEP,
    PageUp: zoom.value + 0.5,
    PageDown: zoom.value - 0.5,
    Home: 1,
    End: props.maxZoom
  }
  if (!(event.key in keys) || !state.value) return
  event.preventDefault()
  setZoom(keys[event.key]!)
  announce()
}
function fromSlider(event: PointerEvent) {
  const rect = slider.value?.getBoundingClientRect()
  if (!rect) return
  let x = (event.clientX - rect.left) / rect.width
  if (getComputedStyle(slider.value!).direction === 'rtl') x = 1 - x
  setZoom(1 + Math.min(Math.max(x, 0), 1) * (props.maxZoom - 1))
}
function onSliderDown(event: PointerEvent) {
  if (!state.value || event.button !== 0) return
  sliding.value = true
  slider.value?.setPointerCapture(event.pointerId)
  fromSlider(event)
}
function onSliderMove(event: PointerEvent) {
  if (sliding.value) fromSlider(event)
}
function onSliderUp(event: PointerEvent) {
  if (!sliding.value) return
  sliding.value = false
  slider.value?.releasePointerCapture(event.pointerId)
}

// ── Handles ─────────────────────────────────────────────────────────────────
const corners: Array<{ handle: Handle; class: string; mark: string }> = [
  { handle: 'nw', class: '-left-4 -top-4 cursor-nwse-resize', mark: 'left-3.5 top-3.5 border-l-[3px] border-t-[3px] rounded-tl-sm' },
  { handle: 'ne', class: '-right-4 -top-4 cursor-nesw-resize', mark: 'right-3.5 top-3.5 border-r-[3px] border-t-[3px] rounded-tr-sm' },
  { handle: 'sw', class: '-left-4 -bottom-4 cursor-nesw-resize', mark: 'left-3.5 bottom-3.5 border-l-[3px] border-b-[3px] rounded-bl-sm' },
  { handle: 'se', class: '-right-4 -bottom-4 cursor-nwse-resize', mark: 'right-3.5 bottom-3.5 border-r-[3px] border-b-[3px] rounded-br-sm' }
]
const sides: Array<{ handle: Handle; class: string; mark: string }> = [
  { handle: 'n', class: 'inset-x-5 -top-3 h-6 cursor-ns-resize', mark: 'h-[3px] w-5' },
  { handle: 's', class: 'inset-x-5 -bottom-3 h-6 cursor-ns-resize', mark: 'h-[3px] w-5' },
  { handle: 'w', class: 'inset-y-5 -left-3 w-6 cursor-ew-resize', mark: 'h-5 w-[3px]' },
  { handle: 'e', class: 'inset-y-5 -right-3 w-6 cursor-ew-resize', mark: 'h-5 w-[3px]' }
]
const active = computed(() => !!gesture.value)

// ── Output ──────────────────────────────────────────────────────────────────
/** The cropped picture on a canvas. See `cropImage` for the options. */
function getCanvas(options?: CropImageOptions): HTMLCanvasElement {
  const r = crop.value
  if (!img.value || !natural.value || !r) throw new Error('The picture hasn’t loaded yet.')
  return cropImage(img.value, r, options)
}
/** The cropped picture as a file, e.g. `await cropper.toBlob({ type: 'image/jpeg', maxSize: 512 })`. */
function toBlob(options: CropBlobOptions = {}): Promise<Blob> {
  const type = options.type ?? 'image/png'
  const background = options.background ?? (type === 'image/jpeg' ? '#ffffff' : undefined)
  return canvasToBlob(getCanvas({ ...options, background }), type, options.quality)
}

defineExpose({ getCanvas, toBlob, reset })
</script>

<template>
  <div :class="cn('flex w-full min-w-0 flex-col gap-3', props.class)">
    <!-- The frame: the picture, darkened outside the crop box. -->
    <div
      ref="frameEl"
      role="application"
      :aria-label="label ?? t('ui.imageCropper.label')"
      :aria-describedby="`${id}-hint`"
      :aria-busy="!state && !failed ? true : undefined"
      :tabindex="state ? 0 : -1"
      :class="
        cn(
          'relative w-full touch-none overflow-hidden rounded-lg border border-ink/10 bg-black select-none',
          'outline-2 outline-offset-2 outline-transparent focus-visible:outline-focus',
          state && (gesture?.kind === 'move' || gesture?.kind === 'pinch' ? 'cursor-grabbing' : 'cursor-grab')
        )
      "
      :style="{ aspectRatio: String(frameAspect) }"
      dir="ltr"
      @pointerdown="onPointerdown"
      @pointermove="onPointermove"
      @pointerup="onPointerup"
      @pointercancel="onPointerup"
      @wheel="onWheel"
      @keydown="onFrameKeydown"
    >
      <img
        ref="img"
        :src="src"
        :crossorigin="crossorigin"
        alt=""
        draggable="false"
        :class="cn('pointer-events-none absolute max-w-none', !state && 'invisible')"
        :style="imageRect ? px(imageRect) : undefined"
        @load="onLoad"
        @error="onError"
      />

      <div v-if="!state && !failed" class="absolute inset-0 flex items-center justify-center text-white">
        <Spinner :label="t('ui.imageCropper.loading')" />
      </div>
      <p v-else-if="failed" class="absolute inset-0 flex items-center justify-center p-4 text-center text-sm text-white" role="alert">
        {{ t('ui.imageCropper.failed') }}
      </p>

      <!-- The crop box. Its shadow darkens everything outside it. -->
      <div
        v-if="boxRect"
        role="group"
        :aria-label="t('ui.imageCropper.area')"
        :aria-describedby="`${id}-box-hint`"
        tabindex="0"
        class="absolute shadow-[0_0_0_9999px_rgb(5_5_5/0.6)] outline-2 outline-offset-2 outline-transparent focus-visible:outline-focus"
        :style="px(boxRect)"
        @keydown="onBoxKeydown"
      >
        <!-- Round pictures: the corners outside the circle are darkened a little. -->
        <div v-if="overlay === 'circle'" class="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <div class="absolute inset-0 rounded-full shadow-[0_0_0_9999px_rgb(5_5_5/0.4)] ring-1 ring-white/70" />
        </div>
        <div v-else class="pointer-events-none absolute inset-0 ring-1 ring-white/70" aria-hidden="true" />

        <!-- Thirds, while moving or cropping. -->
        <div
          v-if="active"
          class="pointer-events-none absolute inset-0 grid grid-cols-3 grid-rows-3"
          aria-hidden="true"
        >
          <span v-for="n in 9" :key="n" :class="cn('border-white/35', n % 3 !== 0 && 'border-r', n <= 6 && 'border-b')" />
        </div>

        <!-- Handles, for the pointer (keys use Shift and the arrows). -->
        <span
          v-for="c in corners"
          :key="c.handle"
          :data-handle="c.handle"
          :class="cn('absolute size-8 pointer-coarse:size-11', c.class)"
          aria-hidden="true"
        >
          <span :class="cn('absolute size-4 border-white drop-shadow pointer-coarse:m-1.5', c.mark)" />
        </span>
        <span
          v-for="s in sides"
          :key="s.handle"
          :data-handle="s.handle"
          :class="cn('absolute flex items-center justify-center', s.class)"
          aria-hidden="true"
        >
          <span :class="cn('rounded-full bg-white drop-shadow', s.mark)" />
        </span>
      </div>
    </div>

    <!-- Zoom. -->
    <div class="flex items-center gap-2">
      <Button
        variant="ghost"
        size="sm"
        square
        :aria-label="t('ui.imageCropper.zoomOut')"
        :disabled="!state || zoom <= 1"
        @click="setZoom(zoom - ZOOM_STEP * 5)"
      >
        <ZoomOut aria-hidden="true" />
      </Button>
      <div
        ref="slider"
        role="slider"
        :tabindex="state ? 0 : -1"
        :aria-label="t('ui.imageCropper.zoom')"
        aria-valuemin="100"
        :aria-valuemax="Math.round(maxZoom * 100)"
        :aria-valuenow="Math.round(zoom * 100)"
        :aria-valuetext="percent(zoom)"
        :aria-disabled="!state || undefined"
        :class="
          cn(
            'group relative flex h-6.5 min-w-12 flex-1 touch-none items-center rounded-sm px-1.5 select-none pointer-coarse:h-11',
            'outline-2 outline-offset-2 outline-transparent focus-visible:outline-focus',
            state ? 'cursor-pointer' : 'cursor-default'
          )
        "
        @keydown="onSliderKeydown"
        @pointerdown="onSliderDown"
        @pointermove="onSliderMove"
        @pointerup="onSliderUp"
        @pointercancel="onSliderUp"
      >
        <div class="relative h-1 w-full rounded-full bg-ink/15" aria-hidden="true">
          <div class="absolute inset-y-0 start-0 rounded-full bg-accent" :style="{ width: `${zoomFraction * 100}%` }" />
          <div
            :class="
              cn(
                'absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent rtl:translate-x-1/2',
                'transition-transform duration-150 group-hover:scale-125 motion-reduce:transition-none',
                sliding && 'scale-125'
              )
            "
            :style="{ insetInlineStart: `${zoomFraction * 100}%` }"
          />
        </div>
      </div>
      <Button
        variant="ghost"
        size="sm"
        square
        :aria-label="t('ui.imageCropper.zoomIn')"
        :disabled="!state || zoom >= maxZoom"
        @click="setZoom(zoom + ZOOM_STEP * 5)"
      >
        <ZoomIn aria-hidden="true" />
      </Button>
      <Button variant="ghost" size="sm" square :aria-label="t('ui.imageCropper.reset')" :disabled="!state" @click="reset">
        <RotateCcw aria-hidden="true" />
      </Button>
    </div>

    <p :id="`${id}-hint`" class="sr-only">{{ t('ui.imageCropper.hint') }}</p>
    <p :id="`${id}-box-hint`" class="sr-only">{{ t('ui.imageCropper.areaHint') }}</p>
    <p class="sr-only" role="status" aria-live="polite">{{ spoken }}</p>
  </div>
</template>
