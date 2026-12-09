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
   * shown as a line on the bar in its own colour. Pair it with their
   * `listened` parts to show their progress live. Not seekable.
   */
  marker?: number
  /**
   * They're playing it now (at `markerRate`, default 1): between updates the
   * marker moves on smoothly by itself, and their heard part fills in with it,
   * so updates every second or so are enough.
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
async function toggle() {
  const el = audio.value
  if (!el) return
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
const heard = computed(() =>
  joined([
    ...listened.value,
    ...(hearing.value ? [hearing.value] : []),
    // Theirs, moving on since their last update.
    ...(props.markerPlaying && props.marker !== undefined && markerNow.value !== undefined
      ? [[props.marker, markerNow.value] as [number, number]]
      : [])
  ])
)
const isHeard = (seconds: number) => heard.value.some(([a, b]) => seconds >= a && seconds <= b)

const on = {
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
    stopHearing()
    playing.value = false
    waiting.value = false
    cancelAnimationFrame(frame)
    if (audio.value && !measuring) position.value = audio.value.currentTime
    emit('pause')
  },
  ended() {
    // Heard to the very end (the last frame may not have been followed).
    if (hearing.value && length.value) hearing.value = [hearing.value[0], length.value]
    stopHearing()
    // Back to the start, ready to play again.
    if (audio.value) audio.value.currentTime = 0
    position.value = 0
    emit('ended')
  },
  timeupdate() {
    if (!audio.value || measuring) return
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
    failed.value = true
    waiting.value = false
    playing.value = false
  }
}

watch(
  () => props.src,
  () => {
    failed.value = false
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
const bars = computed(() =>
  (props.waveform ?? []).map((h, i, all) => ({
    height: `${Math.round(Math.min(Math.max(h, 0.08), 1) * 100)}%`,
    heard: !!length.value && isHeard(((i + 0.5) / all.length) * length.value)
  }))
)
// Someone else's position. While they're playing it moves on from their last
// update at their speed, every frame (at most a few seconds past it, in case
// updates stop), so it glides rather than jumping from update to update.
const markerNow = ref<number>()
let markerFrame = 0
let markerFrom = { at: 0, time: 0 }
function moveMarker() {
  const ahead = ((performance.now() - markerFrom.time) / 1000) * (props.markerRate ?? 1)
  markerNow.value = Math.min(markerFrom.at + Math.min(ahead, 3), length.value ?? Infinity)
  markerFrame = requestAnimationFrame(moveMarker)
}
watch(
  () => [props.marker, props.markerPlaying, props.markerRate] as const,
  ([at, moving]) => {
    cancelAnimationFrame(markerFrame)
    const shown = markerNow.value
    markerNow.value = at
    if (at === undefined || !moving) return
    // An update a moment behind what's already shown (it took a while to
    // arrive) carries on from what's shown rather than stepping back; a real
    // jump back (they went back) is shown.
    const from = shown !== undefined && shown > at && shown - at < 0.75 ? shown : at
    markerNow.value = from
    markerFrom = { at: from, time: performance.now() }
    markerFrame = requestAnimationFrame(moveMarker)
  },
  { immediate: true }
)
onBeforeUnmount(() => cancelAnimationFrame(markerFrame))
const markerAt = computed(() =>
  markerNow.value !== undefined && length.value
    ? `${(Math.min(Math.max(markerNow.value, 0), length.value) / length.value) * 100}%`
    : undefined
)
// The heard parts of the line, as start and width percentages.
const heardParts = computed(() =>
  length.value
    ? heard.value.map(([a, b]) => ({
        start: `${(Math.min(a, length.value!) / length.value!) * 100}%`,
        width: `${((Math.min(b, length.value!) - Math.min(a, length.value!)) / length.value!) * 100}%`
      }))
    : []
)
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
      @loadedmetadata="on.loadedmetadata"
      @durationchange="on.durationchange"
      @error="on.error"
    />

    <Button
      variant="primary"
      size="sm"
      square
      class="shrink-0"
      :aria-label="playing ? t('ui.audioPlayer.pause') : t('ui.audioPlayer.play')"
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
          'group relative flex h-6.5 min-w-12 pointer-coarse:h-11 flex-1 touch-none items-center rounded-sm px-1.5 select-none',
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
      <div v-if="waveform?.length" ref="rail" class="relative flex h-6 w-full items-center justify-between gap-0.5" aria-hidden="true">
        <span
          v-for="(bar, i) in bars"
          :key="i"
          :class="
            cn(
              'max-w-0.5 min-w-px flex-1 rounded-full transition-colors duration-150 motion-reduce:transition-none',
              bar.heard ? 'bg-accent' : 'bg-ink/25'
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
          class="absolute inset-y-0 w-0.5 -translate-x-1/2 rounded-full bg-green-fg ring-2 ring-surface rtl:translate-x-1/2"
          :style="{ insetInlineStart: markerAt }"
        />
      </div>
      <div v-else ref="rail" class="relative h-1 w-full rounded-full bg-ink/15" aria-hidden="true">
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
          class="absolute top-1/2 h-3 w-0.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-green-fg ring-2 ring-surface rtl:translate-x-1/2"
          :style="{ insetInlineStart: markerAt }"
        />
      </div>
    </div>

    <span v-if="failed" class="shrink-0 text-xs text-red-fg" role="status">
      {{ t('ui.audioPlayer.failed') }}
    </span>
    <span v-else class="shrink-0 text-xs text-ink/65 tabular-nums" aria-hidden="true">{{ shownTime }}</span>

    <Button
      variant="ghost"
      size="sm"
      class="w-10 shrink-0 justify-center px-0 tabular-nums pointer-coarse:w-14 pointer-coarse:px-0"
      :aria-label="t('ui.audioPlayer.speed', { rate: rateText })"
      @click="cycleRate"
    >
      {{ rateText }}
    </Button>
  </div>
</template>
