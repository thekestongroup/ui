<script lang="ts">
// Only one player plays at a time. Every AudioPlayer's <audio> is listed here,
// and when any audio or video on the page starts (another player, a video),
// the players that aren't it pause. `play` doesn't bubble, so listen while
// capturing, once for the whole page.
const players = new Set<HTMLAudioElement>()
let listening = false
function pauseOthers(event: Event) {
  for (const audio of players) if (audio !== event.target && !audio.paused) audio.pause()
}
function register(audio: HTMLAudioElement) {
  players.add(audio)
  if (!listening && typeof document !== 'undefined') {
    document.addEventListener('play', pauseOthers, true)
    listening = true
  }
}
function unregister(audio: HTMLAudioElement) {
  players.delete(audio)
}
</script>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, onBeforeUnmount, onMounted, ref, watch, type HTMLAttributes } from 'vue'
import { Pause, Play } from '@lucide/vue'
import { cn } from '../../lib/cn'
import Button from '../Button/Button.vue'
import Spinner from '../Spinner/Spinner.vue'

/**
 * Plays a short recording, such as a voice message: a play / pause button, a
 * bar to see and move the position, the time, and a speed button (1×, 1.5×,
 * 2×). Use it instead of the browser's own `<audio controls>`, which looks
 * different in every browser and can't be translated.
 *
 * It's an outlined box with its own surface, so it looks the same on the
 * page background, in a hovered message row or on a card.
 *
 * Only one player plays at a time: starting one pauses any other that's
 * playing (and a player pauses when a video on the page starts).
 *
 * It keeps track of which parts have been listened to (`v-model:listened`,
 * ranges in seconds) and shows them in the accent colour, so a part that was
 * skipped stays grey. Save them to show the same next time.
 */
export interface AudioPlayerProps {
  /** The recording's address. */
  src: string
  /** What it is, e.g. "Voice message from Sam". Its accessible name; not shown. */
  label: string
  /**
   * Its length in seconds, if you know it. Shown before the recording loads
   * (with `preload="none"` nothing loads until play), and used when the file
   * doesn't say (recordings straight from a browser often don't).
   */
  duration?: number
  /**
   * How much to load before play: `metadata` (the length, the default),
   * `none` (nothing, e.g. to save mobile data) or `auto` (the whole file).
   */
  preload?: 'none' | 'metadata' | 'auto'
  /**
   * Heights of the recording's waveform, each from 0 to 1, e.g. 40 of them.
   * The bar becomes a waveform that fills as it plays. Leave it out for a line.
   */
  waveform?: number[]
  /**
   * Someone else's position in seconds, e.g. a friend listening right now:
   * a blue line on the bar. Not seekable.
   */
  marker?: number
  /**
   * Their heard parts, as [start, end] seconds: a light blue overlay (yours,
   * `listened`, are the accent colour on top).
   */
  markerListened?: Array<[number, number]>
  /**
   * They're playing it now, at `markerRate` (default 1): the marker moves on
   * by itself from `marker`, and their heard part fills in behind it, so
   * start, stop and jump events are enough (no stream of positions). When an
   * event shows it guessed wrong (they'd paused, or gone back), the marker
   * and their heard part slide to where they really are.
   */
  markerPlaying?: boolean
  markerRate?: number
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<AudioPlayerProps>(), {
  preload: 'metadata'
})

/** Playback speed. Use `v-model:rate` to keep someone's choice between recordings. */
const rate = defineModel<number>('rate', { default: 1 })

/**
 * The parts listened to, as [start, end] in seconds, sorted and joined up.
 * Updated as it plays (every few seconds, and on pause, seeking and the end);
 * pass saved ones back to show them.
 */
const listened = defineModel<Array<[number, number]>>('listened', { default: () => [] })

/**
 * Trimming, e.g. a voice message before it's sent: `[start, end]` in
 * seconds. Two handles on the bar set them; the parts outside are dimmed
 * and skipped when it plays. Leave it out (undefined) for no trimming.
 */
const trim = defineModel<[number, number] | undefined>('trim', { default: undefined })

const emit = defineEmits<{
  play: []
  pause: []
  ended: []
  /** The position moved, in seconds: a few times a second while playing, and on seeking. */
  timeupdate: [seconds: number]
}>()

const { t, locale } = useI18n()

const RATES = [1, 1.5, 2]
// Arrow keys move 5 seconds; Page Up / Page Down a tenth of the recording.
const STEP = 5

const audio = ref<HTMLAudioElement>()
const track = ref<HTMLElement>()
// The line or waveform inside the bar, measured for pointer positions.
const rail = ref<HTMLElement>()
const playing = ref(false)
// Asked to play, but the audio isn't ready yet.
const waiting = ref(false)
const failed = ref(false)
const position = ref(0)
const fileDuration = ref<number>()
const dragging = ref(false)
// Working out the length of a file that doesn't give it (see below).
let measuring = false

const length = computed(() => {
  const d = fileDuration.value
  if (d !== undefined && Number.isFinite(d) && d > 0) return d
  return props.duration && props.duration > 0 ? props.duration : undefined
})
const fraction = computed(() => (length.value ? Math.min(position.value / length.value, 1) : 0))

// ── Trimming ────────────────────────────────────────────────────────────────
// What plays: all of it, or the trimmed part.
const bounds = computed<[number, number]>(() => {
  const len = length.value ?? 0
  const [a, b] = trim.value ?? [0, len]
  return [Math.min(Math.max(a, 0), len), Math.min(Math.max(b, 0), len || b)]
})
const trimming = computed(() => trim.value !== undefined && !!length.value)
// At least half a second is kept.
const MIN_TRIM = 0.5
const trimDragging = ref<'start' | 'end'>()
function setTrim(which: 'start' | 'end', seconds: number) {
  const len = length.value
  if (!len) return
  let [a, b] = bounds.value
  if (which === 'start') a = Math.min(Math.max(seconds, 0), b - MIN_TRIM)
  else b = Math.max(Math.min(seconds, len), a + MIN_TRIM)
  trim.value = [Math.round(a * 100) / 100, Math.round(b * 100) / 100]
  // Hear where it now starts, or the last moment before it ends.
  if (audio.value && !audio.value.paused) audio.value.pause()
  seek(which === 'start' ? a : Math.max(a, b - 1.5))
}
function trimFromPointer(event: PointerEvent) {
  const rect = rail.value?.getBoundingClientRect()
  if (!rect || !length.value || !trimDragging.value) return
  let x = (event.clientX - rect.left) / rect.width
  if (getComputedStyle(rail.value!).direction === 'rtl') x = 1 - x
  setTrim(trimDragging.value, Math.min(Math.max(x, 0), 1) * length.value)
}
function onTrimDown(which: 'start' | 'end', event: PointerEvent) {
  if (event.button !== 0) return
  event.stopPropagation()
  trimDragging.value = which
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}
function onTrimMove(event: PointerEvent) {
  if (trimDragging.value) trimFromPointer(event)
}
function onTrimUp(event: PointerEvent) {
  if (!trimDragging.value) return
  trimDragging.value = undefined
  ;(event.currentTarget as HTMLElement).releasePointerCapture(event.pointerId)
}
// Arrow keys: a tenth of a second (a second with Shift).
function onTrimKey(which: 'start' | 'end', event: KeyboardEvent) {
  const step = event.shiftKey ? 1 : 0.1
  const at = which === 'start' ? bounds.value[0] : bounds.value[1]
  const len = length.value ?? 0
  const keys: Record<string, number> = { ArrowRight: at + step, ArrowUp: at + step, ArrowLeft: at - step, ArrowDown: at - step, Home: 0, End: len }
  if (!(event.key in keys)) return
  event.preventDefault()
  event.stopPropagation()
  setTrim(which, keys[event.key]!)
}
const trimStartAt = computed(() => `${length.value ? (bounds.value[0] / length.value) * 100 : 0}%`)
const trimEndAt = computed(() => `${length.value ? (bounds.value[1] / length.value) * 100 : 100}%`)

// ── Time ────────────────────────────────────────────────────────────────────
function clock(seconds: number) {
  const s = Math.max(0, Math.floor(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const ss = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${m}:${ss}`
}
const shownTime = computed(() =>
  length.value === undefined ? clock(position.value) : `${clock(position.value)} / ${clock(length.value)}`
)
const valueText = computed(() =>
  length.value === undefined
    ? clock(position.value)
    : t('ui.audioPlayer.position', { current: clock(position.value), total: clock(length.value) })
)
const rateText = computed(() => `${new Intl.NumberFormat(locale.value).format(rate.value)}×`)

// ── Playing ─────────────────────────────────────────────────────────────────
// Pressing the spinner while it's loading cancels: it stops playing and
// drops the download (a long recording on a slow connection), keeping where
// it was up to. Playing again picks up from there.
let cancelled = false
function cancelLoading(el: HTMLAudioElement) {
  const at = position.value
  el.pause()
  // load() drops the pause event that's on its way, so do what it would.
  stopHearing()
  playing.value = false
  cancelAnimationFrame(frame)
  emit('pause')
  cancelled = true
  el.removeAttribute('src')
  el.load()
  position.value = at
  waiting.value = false
  buffered.value = []
}

// Not in the phone's or computer's media controls once it stops: a paused or
// finished recording lets go of its file, so it doesn't stay on the lock
// screen (or in Control Centre) as "now playing". Playing again picks it up,
// from where it was.
function release(el: HTMLAudioElement) {
  if (cancelled || !el.getAttribute('src')) return
  cancelled = true
  el.removeAttribute('src')
  el.load()
  buffered.value = []
  if (typeof navigator !== 'undefined' && 'mediaSession' in navigator) {
    navigator.mediaSession.metadata = null
    navigator.mediaSession.playbackState = 'none'
  }
}

async function toggle() {
  const el = audio.value
  if (!el) return
  if (waiting.value) {
    cancelLoading(el)
    return
  }
  // At (or right by) the end: Play starts it again from the beginning (of
  // the trimmed part, when trimming; and from there if it's outside it).
  if (!playing.value && length.value) {
    const [a, b] = bounds.value
    const outside = trimming.value && (position.value < a || position.value >= b - 0.05)
    if (outside || position.value >= length.value - 0.1) position.value = a
  }
  if (cancelled) {
    cancelled = false
    el.src = props.src
    el.currentTime = position.value
  } else if (!playing.value && Math.abs(el.currentTime - position.value) > 0.05) {
    el.currentTime = position.value
  }
  if (playing.value) {
    el.pause()
    return
  }
  if (failed.value) {
    failed.value = false
    el.load()
  }
  waiting.value = true
  try {
    await el.play()
  } catch (error) {
    // Paused before it started (another player, or pressed again) isn't a failure.
    waiting.value = false
    if ((error as DOMException)?.name !== 'AbortError') failed.value = true
  }
}

defineExpose({
  /** Starts playing (from the start if it's at the end), e.g. the next voice message after this one. */
  play: () => (playing.value || waiting.value ? undefined : toggle()),
  /** Pauses it. */
  pause: () => audio.value?.pause()
})

function cycleRate() {
  rate.value = RATES[(RATES.indexOf(rate.value) + 1) % RATES.length] ?? 1
}
watch(rate, (r) => audio.value && (audio.value.playbackRate = r))

// While playing, follow the position every frame so the bar moves smoothly
// (`timeupdate` only comes four times a second).
let frame = 0
function follow() {
  if (audio.value && !dragging.value && !measuring) {
    position.value = audio.value.currentTime
    hear(position.value)
    // The end of the trimmed part: stop there.
    if (trimming.value && position.value >= bounds.value[1]) {
      audio.value.pause()
      return
    }
  }
  frame = requestAnimationFrame(follow)
}

// ── Listened ────────────────────────────────────────────────────────────────
// The part being heard right now, from where playing started (or carried on
// from) to the position. It joins `listened` every few seconds, and when
// playing stops or jumps.
const hearing = ref<[number, number]>()
// Joins ranges that overlap or nearly touch (a frame apart).
function joined(ranges: Array<[number, number]>) {
  const sorted = ranges.filter(([a, b]) => b > a).sort((x, y) => x[0] - y[0])
  const out: Array<[number, number]> = []
  for (const [a, b] of sorted) {
    const last = out.at(-1)
    if (last && a <= last[1] + 0.25) last[1] = Math.max(last[1], b)
    else out.push([a, b])
  }
  return out
}
function keep() {
  const h = hearing.value
  if (h && h[1] - h[0] > 0.05) listened.value = joined([...listened.value, [h[0], h[1]]])
  hearing.value = h ? [h[1], h[1]] : undefined
}
function hear(at: number) {
  const h = hearing.value
  // A jump (seeking, or the browser skipping): start a new part.
  if (!h || at < h[1] - 0.05 || at - h[1] > 1.5) {
    keep()
    hearing.value = [at, at]
    return
  }
  hearing.value = [h[0], at]
  if (at - h[0] >= 3) keep()
}
function stopHearing() {
  keep()
  hearing.value = undefined
}
// Yours (the accent colour).
const heard = computed(() => joined([...listened.value, ...(hearing.value ? [hearing.value] : [])]))
// Theirs (light blue): what they've said, and while they're playing (or the
// marker's sliding to a correction), from their last event to the marker.
const theirs = computed(() =>
  joined([
    ...(props.markerListened ?? []),
    ...(markerTail.value !== undefined && markerNow.value !== undefined
      ? [[Math.min(markerTail.value, markerNow.value), Math.max(markerTail.value, markerNow.value)] as [number, number]]
      : [])
  ])
)
const within = (spans: Array<[number, number]>, seconds: number) => spans.some(([a, b]) => seconds >= a && seconds <= b)

// What's downloaded so far, as [start, end] seconds. A long recording
// streams as it plays (the browser asks for parts, not the whole file), and
// the bar shows how much is ready in a slightly darker grey, like a video
// player's buffer bar.
const buffered = ref<Array<[number, number]>>([])
function readBuffered() {
  const b = audio.value?.buffered
  const out: Array<[number, number]> = []
  if (b) for (let i = 0; i < b.length; i++) out.push([b.start(i), b.end(i)])
  buffered.value = out
}

// Played to the end: back to the start, ready to play again.
let finishedAt = 0
function finished() {
  // Once only, whichever of pause and ended comes first.
  if (Date.now() - finishedAt < 500) return
  finishedAt = Date.now()
  // Heard to the very end (the last frame may not have been followed).
  if (hearing.value && length.value) hearing.value = [hearing.value[0], length.value]
  stopHearing()
  if (audio.value && !cancelled) audio.value.currentTime = 0
  position.value = 0
  emit('ended')
}

const on = {
  progress: readBuffered,
  play() {
    playing.value = true
    emit('play')
  },
  playing() {
    waiting.value = false
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(follow)
  },
  waiting() {
    waiting.value = true
  },
  canplay() {
    if (audio.value?.paused) waiting.value = false
  },
  pause() {
    // At the end the browser pauses just before "ended", and letting go of
    // the file here means "ended" never comes: finish it now.
    const atEnd = !!audio.value?.ended && !measuring && !cancelled
    if (atEnd) finished()
    stopHearing()
    playing.value = false
    waiting.value = false
    cancelAnimationFrame(frame)
    if (audio.value && !measuring && !cancelled) {
      if (!atEnd) position.value = audio.value.currentTime
      release(audio.value)
    }
    emit('pause')
  },
  ended() {
    finished()
  },
  timeupdate() {
    if (!audio.value || measuring || cancelled) return
    readBuffered()
    if (!dragging.value && !playing.value) position.value = audio.value.currentTime
    emit('timeupdate', audio.value.currentTime)
  },
  loadedmetadata() {
    const el = audio.value
    if (!el) return
    el.playbackRate = rate.value
    if (Number.isFinite(el.duration)) {
      fileDuration.value = el.duration
    } else if (!props.duration) {
      // Recordings made in a browser (MediaRecorder) often don't say how long
      // they are. Seeking far past the end makes the browser find out.
      measuring = true
      el.currentTime = 1e9
    }
  },
  durationchange() {
    const el = audio.value
    if (!el || !Number.isFinite(el.duration)) return
    fileDuration.value = el.duration
    if (measuring) {
      measuring = false
      el.currentTime = position.value
    }
  },
  error() {
    if (cancelled) return
    failed.value = true
    waiting.value = false
    playing.value = false
  }
}

watch(
  () => props.src,
  () => {
    failed.value = false
    cancelled = false
    position.value = 0
    fileDuration.value = undefined
    measuring = false
  }
)

onMounted(() => audio.value && register(audio.value))
onBeforeUnmount(() => {
  stopHearing()
  cancelAnimationFrame(frame)
  if (audio.value) unregister(audio.value)
})

// ── Seeking ─────────────────────────────────────────────────────────────────
function seek(seconds: number) {
  if (!length.value) return
  const to = Math.min(Math.max(seconds, 0), length.value)
  stopHearing()
  position.value = to
  // Before anything has loaded, the browser keeps this as where to start.
  if (audio.value) audio.value.currentTime = to
}

function onKeydown(event: KeyboardEvent) {
  if (!length.value) return
  const keys: Record<string, number> = {
    ArrowRight: position.value + STEP,
    ArrowUp: position.value + STEP,
    ArrowLeft: position.value - STEP,
    ArrowDown: position.value - STEP,
    PageUp: position.value + length.value / 10,
    PageDown: position.value - length.value / 10,
    Home: 0,
    End: length.value
  }
  if (!(event.key in keys)) return
  event.preventDefault()
  seek(keys[event.key]!)
}

function fromPointer(event: PointerEvent) {
  const rect = rail.value?.getBoundingClientRect()
  if (!rect || !length.value) return
  let x = (event.clientX - rect.left) / rect.width
  if (getComputedStyle(track.value!).direction === 'rtl') x = 1 - x
  seek(Math.min(Math.max(x, 0), 1) * length.value)
}
function onPointerdown(event: PointerEvent) {
  if (!length.value || event.button !== 0) return
  dragging.value = true
  track.value?.setPointerCapture(event.pointerId)
  fromPointer(event)
}
function onPointermove(event: PointerEvent) {
  if (dragging.value) fromPointer(event)
}
function onPointerup(event: PointerEvent) {
  if (!dragging.value) return
  dragging.value = false
  track.value?.releasePointerCapture(event.pointerId)
}

// ── Waveform ────────────────────────────────────────────────────────────────
// A bar is heard once its middle has been listened to.
// As many bars as fit (at least 1px each with a 2px gap): in a narrow space
// neighbouring levels are merged (the loudest of them), so the waveform
// never runs under the time.
const railWidth = ref(0)
let resize: ResizeObserver | undefined
// The rail changes when a waveform arrives (the line becomes bars).
watch(rail, (el) => {
  resize?.disconnect()
  if (!el || typeof ResizeObserver === 'undefined') return
  resize ??= new ResizeObserver(([e]) => {
    const w = Math.round(e?.contentRect.width ?? 0)
    if (railWidth.value !== w) railWidth.value = w
  })
  resize.observe(el)
})
onBeforeUnmount(() => resize?.disconnect())
const levels = computed(() => {
  const all = props.waveform ?? []
  const fit = railWidth.value ? Math.max(Math.floor((railWidth.value + 2) / 3), 1) : all.length
  if (all.length <= fit) return all
  return Array.from({ length: fit }, (_, i) => {
    const a = Math.floor((i * all.length) / fit)
    const b = Math.max(Math.floor(((i + 1) * all.length) / fit), a + 1)
    return Math.max(...all.slice(a, b))
  })
})
const bars = computed(() =>
  levels.value.map((h, i, all) => ({
    height: `${Math.round(Math.min(Math.max(h, 0.08), 1) * 100)}%`,
    heard: !!length.value && within(heard.value, ((i + 0.5) / all.length) * length.value),
    theirs: !!length.value && within(theirs.value, ((i + 0.5) / all.length) * length.value),
    loaded: !!length.value && within(buffered.value, ((i + 0.5) / all.length) * length.value)
  }))
)
// Someone else's position. While they're playing it moves on from their
// last event at their speed, every frame, to the end. When an event says
// otherwise (paused, or somewhere else), it slides there over a moment
// rather than jumping, and their heard part follows it.
const markerNow = ref<number>()
// Where the heard part being drawn up to the marker starts (their last
// event's position), while playing or sliding; undefined otherwise.
const markerTail = ref<number>()
let markerFrame = 0
const SLIDE = 400
const reducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
function playFrom(at: number) {
  const start = performance.now()
  const step = () => {
    const ahead = ((performance.now() - start) / 1000) * (props.markerRate ?? 1)
    markerNow.value = Math.min(at + ahead, length.value ?? Infinity)
    markerFrame = requestAnimationFrame(step)
  }
  step()
}
function slideTo(to: number, then?: () => void) {
  const from = markerNow.value
  if (from === undefined || Math.abs(from - to) < 0.05 || reducedMotion()) {
    markerNow.value = to
    then?.()
    return
  }
  const start = performance.now()
  const step = () => {
    const k = Math.min((performance.now() - start) / SLIDE, 1)
    const eased = 1 - (1 - k) ** 3
    markerNow.value = from + (to - from) * eased
    if (k < 1) markerFrame = requestAnimationFrame(step)
    else then?.()
  }
  step()
}
watch(
  () => [props.marker, props.markerPlaying, props.markerRate] as const,
  ([at, moving]) => {
    cancelAnimationFrame(markerFrame)
    if (at === undefined) {
      markerNow.value = markerTail.value = undefined
      return
    }
    const shown = markerNow.value
    if (moving) {
      // Just behind what's shown (the event took a moment to arrive): carry
      // on from what's shown. Anything else: slide there, then carry on.
      if (shown !== undefined && shown > at && shown - at < 0.75) {
        markerTail.value = at
        playFrom(shown)
      } else {
        // A jump: nothing's heard along the way, so no blue while it slides.
        markerTail.value = undefined
        slideTo(at, () => {
          markerTail.value = at
          playFrom(at)
        })
      }
      return
    }
    // Stopped: slide to where they stopped; the guessed part beyond it
    // shrinks away with the marker.
    markerTail.value = Math.min(at, shown ?? at)
    slideTo(at, () => (markerTail.value = undefined))
  },
  { immediate: true }
)
onBeforeUnmount(() => cancelAnimationFrame(markerFrame))
const markerAt = computed(() =>
  markerNow.value !== undefined && length.value
    ? `${(Math.min(Math.max(markerNow.value, 0), length.value) / length.value) * 100}%`
    : undefined
)
// Heard parts of the line, as start and width percentages.
function parts(spans: Array<[number, number]>) {
  const l = length.value
  if (!l) return []
  return spans.map(([a, b]) => ({
    start: `${(Math.min(a, l) / l) * 100}%`,
    width: `${((Math.min(b, l) - Math.min(a, l)) / l) * 100}%`
  }))
}
const heardParts = computed(() => parts(heard.value))
const theirParts = computed(() => parts(theirs.value))
const loadedParts = computed(() => parts(buffered.value))
</script>

<template>
  <div
    role="group"
    :aria-label="label"
    :aria-busy="waiting || undefined"
    :class="
      cn(
        // A box of its own, like an attachment: its own outline and surface, so it sits
        // well on the page, in a hovered message row or on a card.
        'flex w-full min-w-0 items-center gap-2 rounded-lg border border-ink/10 bg-surface p-1 text-ink',
        props.class
      )
    "
  >
    <audio
      ref="audio"
      :src="src"
      :preload="preload"
      class="hidden"
      @play="on.play"
      @playing="on.playing"
      @waiting="on.waiting"
      @canplay="on.canplay"
      @pause="on.pause"
      @ended="on.ended"
      @timeupdate="on.timeupdate"
      @progress="on.progress"
      @loadedmetadata="on.loadedmetadata"
      @durationchange="on.durationchange"
      @error="on.error"
    />

    <Button
      variant="primary"
      size="sm"
      square
      class="shrink-0"
      :aria-label="waiting ? t('ui.audioPlayer.cancel') : playing ? t('ui.audioPlayer.pause') : t('ui.audioPlayer.play')"
      @click="toggle"
    >
      <Spinner v-if="waiting" size="sm" />
      <Pause v-else-if="playing" class="size-3.5" fill="currentColor" aria-hidden="true" />
      <Play v-else class="size-3.5" fill="currentColor" aria-hidden="true" />
    </Button>

    <!-- The bar: a slider, as tall as the buttons, around a thin line or the
         waveform. -->
    <div
      ref="track"
      role="slider"
      :tabindex="length ? 0 : -1"
      :aria-label="t('ui.audioPlayer.seek')"
      aria-valuemin="0"
      :aria-valuemax="Math.round(length ?? 0)"
      :aria-valuenow="Math.round(position)"
      :aria-valuetext="valueText"
      :aria-disabled="!length || undefined"
      :class="
        cn(
          'group relative flex h-6.5 min-w-12 flex-1 touch-none items-center rounded-sm px-1.5 select-none pointer-coarse:after:absolute pointer-coarse:after:-inset-y-2 pointer-coarse:after:inset-x-0 pointer-coarse:after:content-[\'\']',
          'outline-2 outline-offset-2 outline-transparent focus-visible:outline-focus',
          length ? 'cursor-pointer' : 'cursor-default'
        )
      "
      @keydown="onKeydown"
      @pointerdown="onPointerdown"
      @pointermove="onPointermove"
      @pointerup="onPointerup"
      @pointercancel="onPointerup"
    >
      <div v-if="waveform?.length" ref="rail" class="relative flex h-6 w-full min-w-0 items-center justify-between gap-0.5" :aria-hidden="!trimming || undefined">
        <span
          v-for="(bar, i) in bars"
          :key="i"
          :class="
            cn(
              'max-w-0.5 min-w-px flex-1 rounded-full transition-colors duration-300 motion-reduce:transition-none',
              bar.heard ? 'bg-accent' : bar.theirs ? 'bg-blue-fg/55' : bar.loaded ? 'bg-ink/40' : 'bg-ink/25'
            )
          "
          :style="{ height: bar.height }"
        />
        <!-- Where it's up to. -->
        <span
          v-if="length && (playing || position > 0)"
          class="absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-ink rtl:translate-x-1/2"
          :style="{ insetInlineStart: `${fraction * 100}%` }"
        />
        <span
          v-if="markerAt"
          class="absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-blue-fg ring-2 ring-surface rtl:translate-x-1/2"
          :style="{ insetInlineStart: markerAt }"
        />
        <!-- Trimming: the parts left out dimmed, and a handle at each end. -->
        <template v-if="trimming">
          <span class="pointer-events-none absolute -inset-y-1 start-0 rounded-s-sm bg-surface/75" :style="{ width: trimStartAt }" />
          <span class="pointer-events-none absolute -inset-y-1 end-0 rounded-e-sm bg-surface/75" :style="{ insetInlineStart: trimEndAt }" />
          <span
            v-for="which in (['start', 'end'] as const)"
            :key="which"
            role="slider"
            tabindex="0"
            :aria-label="which === 'start' ? t('ui.audioPlayer.trimStart') : t('ui.audioPlayer.trimEnd')"
            aria-valuemin="0"
            :aria-valuemax="Math.round((length ?? 0) * 10) / 10"
            :aria-valuenow="Math.round(bounds[which === 'start' ? 0 : 1] * 10) / 10"
            :aria-valuetext="clock(bounds[which === 'start' ? 0 : 1])"
            :class="
              cn(
                'absolute top-1/2 z-10 flex h-7 w-3 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center rounded-sm bg-accent shadow-sm rtl:translate-x-1/2',
                'outline-2 outline-offset-1 outline-transparent focus-visible:outline-focus pointer-coarse:after:absolute pointer-coarse:after:-inset-x-3 pointer-coarse:after:-inset-y-2',
                trimDragging === which && 'scale-110'
              )
            "
            :style="{ insetInlineStart: which === 'start' ? trimStartAt : trimEndAt }"
            @pointerdown="onTrimDown(which, $event)"
            @pointermove="onTrimMove"
            @pointerup="onTrimUp"
            @pointercancel="onTrimUp"
            @keydown="onTrimKey(which, $event)"
          >
            <span class="h-3 w-0.5 rounded-full bg-accent-contrast/80" aria-hidden="true" />
          </span>
        </template>
      </div>
      <div v-else ref="rail" class="relative h-1 w-full rounded-full bg-ink/15" :aria-hidden="!trimming || undefined">
        <div
          v-for="(part, i) in loadedParts"
          :key="`loaded-${i}`"
          class="absolute inset-y-0 rounded-full bg-ink/15"
          :style="{ insetInlineStart: part.start, width: part.width }"
        />
        <div
          v-for="(part, i) in theirParts"
          :key="`theirs-${i}`"
          class="absolute inset-y-0 rounded-full bg-blue-fg/40"
          :style="{ insetInlineStart: part.start, width: part.width }"
        />
        <div
          v-for="(part, i) in heardParts"
          :key="i"
          class="absolute inset-y-0 rounded-full bg-accent"
          :style="{ insetInlineStart: part.start, width: part.width }"
        />
        <div
          :class="
            cn(
              'absolute top-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent rtl:translate-x-1/2',
              'transition-transform duration-150 group-hover:scale-125 motion-reduce:transition-none',
              dragging && 'scale-125',
              !length && 'opacity-0'
            )
          "
          :style="{ insetInlineStart: `${fraction * 100}%` }"
        />
        <div
          v-if="markerAt"
          class="absolute top-1/2 h-3 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-fg ring-2 ring-surface rtl:translate-x-1/2"
          :style="{ insetInlineStart: markerAt }"
        />
        <!-- Trimming: the parts left out dimmed, and a handle at each end. -->
        <template v-if="trimming">
          <span class="pointer-events-none absolute -inset-y-1 start-0 rounded-s-sm bg-surface/75" :style="{ width: trimStartAt }" />
          <span class="pointer-events-none absolute -inset-y-1 end-0 rounded-e-sm bg-surface/75" :style="{ insetInlineStart: trimEndAt }" />
          <span
            v-for="which in (['start', 'end'] as const)"
            :key="which"
            role="slider"
            tabindex="0"
            :aria-label="which === 'start' ? t('ui.audioPlayer.trimStart') : t('ui.audioPlayer.trimEnd')"
            aria-valuemin="0"
            :aria-valuemax="Math.round((length ?? 0) * 10) / 10"
            :aria-valuenow="Math.round(bounds[which === 'start' ? 0 : 1] * 10) / 10"
            :aria-valuetext="clock(bounds[which === 'start' ? 0 : 1])"
            :class="
              cn(
                'absolute top-1/2 z-10 flex h-7 w-3 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize touch-none items-center justify-center rounded-sm bg-accent shadow-sm rtl:translate-x-1/2',
                'outline-2 outline-offset-1 outline-transparent focus-visible:outline-focus pointer-coarse:w-4 pointer-coarse:after:absolute pointer-coarse:after:-inset-x-3 pointer-coarse:after:-inset-y-2',
                trimDragging === which && 'scale-110'
              )
            "
            :style="{ insetInlineStart: which === 'start' ? trimStartAt : trimEndAt }"
            @pointerdown="onTrimDown(which, $event)"
            @pointermove="onTrimMove"
            @pointerup="onTrimUp"
            @pointercancel="onTrimUp"
            @keydown="onTrimKey(which, $event)"
          >
            <span class="h-3 w-0.5 rounded-full bg-accent-contrast/80" aria-hidden="true" />
          </span>
        </template>
      </div>
    </div>

    <span v-if="failed" class="shrink-0 text-xs text-red-fg" role="status">
      {{ t('ui.audioPlayer.failed') }}
    </span>
    <span v-else class="shrink-0 text-xs text-ink/65 tabular-nums" aria-hidden="true">{{ shownTime }}</span>

    <Button
      variant="ghost"
      size="sm"
      class="w-10 shrink-0 justify-center px-0 tabular-nums"
      :aria-label="t('ui.audioPlayer.speed', { rate: rateText })"
      @click="cycleRate"
    >
      {{ rateText }}
    </Button>
  </div>
</template>
