<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, ref, watch, type HTMLAttributes } from 'vue'
import {
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  type DialogContentProps
} from 'reka-ui'
import { fromToasts } from '../../lib/toasts'
import { cn } from '../../lib/cn'
import { lastInputWasKeyboard, watchInputModality } from '../../lib/inputModality'

/**
 * A panel from the bottom of the screen with a handle at its top, like a
 * phone's sheets: at a lower height (`height`) or, dragging the handle up or
 * tapping it, nearly the full height of the screen (a little short of the top, so it still reads as a drawer); dragging it down again (or
 * tapping) brings it back. Dragged well below its lower height, it closes.
 * On a touch screen it can be dragged from anywhere on it, not just the
 * handle: down once what's under the finger is scrolled to its top, and up
 * while it's at the lower height (add `data-drawer-no-drag` to opt a part out).
 *
 * A Slideover from the bottom with a handle. It's a dialog: by default it's
 * modal (focus stays inside, the page behind is dimmed and doesn't scroll,
 * Escape and tapping outside close it). With `modal` false it's a panel
 * alongside the page instead, e.g. emoji in place of a phone's keyboard: no
 * dimming, focus isn't kept inside, the page keeps working, and only Escape
 * closes it. Leave room for it yourself so it doesn't cover what's needed.
 *
 * Slots: default (the content, filling the panel under the handle; gets
 * `{ close, expanded }`), title and description (for screen readers unless
 * `showTitle`).
 */
export interface DrawerProps {
  /** Its name. Read out by screen readers; shown at the top if `showTitle`. */
  title: string
  /** Text under the title, for screen readers unless `showTitle`. */
  description?: string
  /** Show the title (and description) at the top, under the handle. */
  showTitle?: boolean
  /**
   * Its lower height, as a CSS length. Default: half the screen, at most
   * 26rem (about a phone keyboard's height).
   */
  height?: string
  /** Modal: dims and blocks the page behind. False: a panel beside the page that only Escape closes. */
  modal?: boolean
  /** Close on Escape and (modal) on tapping outside. */
  dismissible?: boolean
  /** Render at the end of the page (true), inside a given element, or in place (false). */
  portal?: boolean | string | HTMLElement
  /** Passed to Reka's DialogContent. */
  content?: Omit<DialogContentProps, 'as' | 'asChild' | 'forceMount'>
  ui?: {
    overlay?: HTMLAttributes['class']
    content?: HTMLAttributes['class']
    handle?: HTMLAttributes['class']
    body?: HTMLAttributes['class']
  }
}

const { t } = useI18n()
const props = withDefaults(defineProps<DrawerProps>(), {
  height: 'min(50dvh, 26rem)',
  modal: true,
  dismissible: true,
  portal: true
})

defineSlots<{
  default?(props: { close: () => void; expanded: boolean }): unknown
  title?(): unknown
  description?(): unknown
}>()

/** Whether it's open. */
const open = defineModel<boolean>('open', { default: false })
/** Whether it's at its full height. Back to the lower height each time it opens. */
const expanded = defineModel<boolean>('expanded', { default: false })
watch(open, (o) => {
  if (o) expanded.value = false
})
const close = () => (open.value = false)

function preventDismiss(event: Event) {
  if (!props.dismissible) event.preventDefault()
}
// Not modal: it's part of the page, so pressing outside it doesn't close it.
function onInteractOutside(event: Event) {
  if (!props.modal || !props.dismissible || fromToasts(event)) event.preventDefault()
}

watchInputModality()
function onOpenAutoFocus(event: Event) {
  // The panel itself, so its name is read out and no ring shows after a tap;
  // after a key, the first control as usual. Not modal: focus stays where it
  // is (e.g. a button that opened it), which is the page's to decide.
  if (!props.modal) return event.preventDefault()
  if (!lastInputWasKeyboard()) {
    event.preventDefault()
    ;(event.target as HTMLElement).focus()
  }
}
// Not modal: focus isn't put back anywhere when it closes (the page decides,
// e.g. back to the message box).
function onCloseAutoFocus(event: Event) {
  if (!props.modal) return event.preventDefault()
  // Something chosen in it moved focus elsewhere (e.g. Reply, into a
  // message box): it stays there, not back on what opened the drawer.
  const a = typeof document !== 'undefined' ? document.activeElement : null
  if (a && a !== document.body && !a.closest('[role="dialog"]')) event.preventDefault()
}

// ── Dragging the handle ─────────────────────────────────────────────────────
// While dragging, its height follows the finger (in px); on letting go it
// settles at the lower or full height, whichever it was moved towards (or
// closes, dragged well below the lower height). Moving less than 6px is a
// tap: it switches between the two.
const contentRef = ref<{ $el: HTMLElement }>()
const dragHeight = ref<number>()
let drag: { y: number; start: number; low: number; full: number; moved: boolean; last: number; lastY: number; velocity: number } | undefined

// Its full height stops short of the top of the screen (below the status
// bar, and a little more), so it still looks like a drawer over the page.
const FULL = 'calc(100dvh - max(env(safe-area-inset-top) + 0.75rem, 2rem))'
function px(height: string) {
  const probe = document.createElement('div')
  probe.style.cssText = `position:fixed;visibility:hidden;height:${height}`
  document.body.append(probe)
  const h = probe.getBoundingClientRect().height
  probe.remove()
  return h
}
const lowPx = () => px(props.height)

function onPointerDown(event: PointerEvent) {
  const el = contentRef.value?.$el
  if (event.button !== 0 || !el) return
  const start = el.getBoundingClientRect().height
  drag = { y: event.clientY, start, low: lowPx(), full: px(FULL), moved: false, last: event.timeStamp, lastY: event.clientY, velocity: 0 }
  ;(event.currentTarget as HTMLElement).setPointerCapture(event.pointerId)
}
function onPointerMove(event: PointerEvent) {
  if (!drag) return
  const dy = event.clientY - drag.y
  if (!drag.moved && Math.abs(dy) < 6) return
  drag.moved = true
  const dt = event.timeStamp - drag.last
  if (dt > 0) drag.velocity = (event.clientY - drag.lastY) / dt
  drag.last = event.timeStamp
  drag.lastY = event.clientY
  dragHeight.value = Math.max(0, Math.min(drag.full, drag.start - dy))
}
function onPointerUp() {
  const d = drag
  drag = undefined
  if (!d) return
  const h = dragHeight.value
  dragHeight.value = undefined
  if (!d.moved || h === undefined) return // a tap: the click toggles
  suppressClick = true
  const full = d.full
  // A flick decides; otherwise wherever it's nearest.
  if (d.velocity > 0.5 || h < d.low * 0.6) {
    if (h < d.low * 0.6 && props.dismissible) return close()
    expanded.value = false
    return
  }
  if (d.velocity < -0.5) {
    expanded.value = true
    return
  }
  expanded.value = h > (d.low + full) / 2
}

// ── Dragging anywhere on it (touch) ─────────────────────────────────────────
// Like a phone's sheets: dragging down anywhere, once what's under the finger
// is scrolled to its top, moves the panel down; dragging up anywhere while
// it's at the lower height makes it taller. Otherwise the content scrolls as
// usual, and sideways swipes (e.g. a row of tabs) are left alone. Touch
// events, not pointer events: the browser cancels pointer events once it
// starts scrolling, and only a touchmove can stop it doing that.
let touch: { x: number; y: number; scroller?: HTMLElement; decided?: 'drag' | 'scroll' } | undefined
function scrollerAt(target: EventTarget | null, root: HTMLElement) {
  for (let el = target as HTMLElement | null; el && el !== root; el = el.parentElement) {
    const o = getComputedStyle(el).overflowY
    if ((o === 'auto' || o === 'scroll') && el.scrollHeight > el.clientHeight + 1) return el
  }
  return undefined
}
function onTouchStart(event: TouchEvent) {
  const el = contentRef.value?.$el
  const t = event.touches[0]
  if (!el || !t || event.touches.length > 1 || drag) return
  // The handle has its own dragging; text boxes keep their own gestures.
  if ((event.target as HTMLElement).closest('[data-drawer-handle], input, textarea, [contenteditable="true"], [data-drawer-no-drag]')) return
  touch = { x: t.clientX, y: t.clientY, scroller: scrollerAt(event.target, el) }
}
function onTouchMove(event: TouchEvent) {
  const t = event.touches[0]
  if (!touch || !t) return
  if (!touch.decided) {
    const dx = t.clientX - touch.x
    const dy = t.clientY - touch.y
    if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return
    const atTop = !touch.scroller || touch.scroller.scrollTop <= 0
    const vertical = Math.abs(dy) > Math.abs(dx)
    const drags = vertical && ((dy > 0 && atTop) || (dy < 0 && !expanded.value))
    touch.decided = drags ? 'drag' : 'scroll'
    if (!drags) return
    const el = contentRef.value!.$el
    drag = { y: t.clientY, start: el.getBoundingClientRect().height, low: lowPx(), full: px(FULL), moved: false, last: event.timeStamp, lastY: t.clientY, velocity: 0 }
  }
  if (touch.decided !== 'drag' || !drag) return
  if (event.cancelable) event.preventDefault()
  onPointerMove({ clientY: t.clientY, timeStamp: event.timeStamp } as PointerEvent)
}
function onTouchEnd() {
  const was = touch?.decided
  touch = undefined
  if (was !== 'drag') return
  onPointerUp()
  // A drag that ended on a button isn't a press of it.
  suppressClick = false
}

let suppressClick = false
function onHandleClick() {
  if (suppressClick) {
    suppressClick = false
    return
  }
  expanded.value = !expanded.value
}
function onHandleKeydown(event: KeyboardEvent) {
  if (event.key === 'ArrowUp' && !expanded.value) {
    event.preventDefault()
    expanded.value = true
  } else if (event.key === 'ArrowDown' && expanded.value) {
    event.preventDefault()
    expanded.value = false
  }
}

const style = computed(() => ({
  height: dragHeight.value !== undefined ? `${dragHeight.value}px` : expanded.value ? FULL : props.height
}))

const portalTarget = () =>
  typeof props.portal === 'string' || props.portal instanceof HTMLElement ? props.portal : undefined

const panel = [
  'fixed inset-x-0 bottom-0 z-50 flex max-h-dvh flex-col rounded-t-2xl border-t border-ink/10 bg-surface-elevated text-ink shadow-xl outline-none [--color-surface:var(--color-surface-raised)]',
  'pb-[env(safe-area-inset-bottom)]',
  // Holding a finger on it (to drag, or on a button) doesn't select its text
  // or bring up the phone's menu; text boxes in it still work as usual.
  'select-none [-webkit-touch-callout:none] [&_input]:select-text [&_textarea]:select-text [&_[contenteditable=true]]:select-text',
  'data-[state=open]:animate-slide-in-bottom data-[state=closed]:animate-slide-out-bottom',
  'motion-reduce:data-[state=open]:animate-fade-in motion-reduce:data-[state=closed]:animate-fade-out'
]
</script>

<template>
  <DialogRoot :open="open" :modal="modal" @update:open="(o: boolean) => (open = o)">
    <DialogPortal :disabled="portal === false" :to="portalTarget()">
      <DialogOverlay
        v-if="modal"
        :class="cn('fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out', ui?.overlay)"
      />
      <DialogContent
        ref="contentRef"
        v-bind="content"
        :class="cn(panel, dragHeight === undefined && 'transition-[height] duration-200 ease-out motion-reduce:transition-none', ui?.content)"
        :style="style"
        @escape-key-down="preventDismiss"
        @interact-outside="onInteractOutside"
        @open-auto-focus="onOpenAutoFocus"
        @close-auto-focus="onCloseAutoFocus"
        @touchstart.passive="onTouchStart"
        @touchmove="onTouchMove"
        @touchend="onTouchEnd"
        @touchcancel="onTouchEnd"
      >
        <!-- The handle: a bar to drag, and a button (tap, Enter, ↑ / ↓) to
             switch between the lower and full height. Its touch area is the
             panel's whole width and 24px tall; touch-action none so dragging
             it doesn't scroll the page. -->
        <button
          type="button"
          data-drawer-handle
          :aria-label="expanded ? t('ui.drawer.shorter') : t('ui.drawer.taller')"
          :aria-expanded="expanded"
          :class="cn(
            'group flex h-6 w-full shrink-0 cursor-grab touch-none items-center justify-center rounded-t-2xl outline-none select-none active:cursor-grabbing',
            ui?.handle
          )"
          @pointerdown="onPointerDown"
          @pointermove="onPointerMove"
          @pointerup="onPointerUp"
          @pointercancel="onPointerUp"
          @click="onHandleClick"
          @keydown="onHandleKeydown"
        >
          <span
            aria-hidden="true"
            class="h-1.5 w-10 rounded-full bg-ink/25 group-hover:bg-ink/40 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-focus-visible:outline-focus"
          />
        </button>
        <div v-if="showTitle" class="flex shrink-0 flex-col gap-1 px-4 pb-2">
          <DialogTitle class="text-lg"><slot name="title">{{ title }}</slot></DialogTitle>
          <DialogDescription v-if="description || $slots.description" class="text-sm text-ink/65">
            <slot name="description">{{ description }}</slot>
          </DialogDescription>
        </div>
        <template v-else>
          <DialogTitle class="sr-only"><slot name="title">{{ title }}</slot></DialogTitle>
          <DialogDescription v-if="description || $slots.description" class="sr-only">
            <slot name="description">{{ description }}</slot>
          </DialogDescription>
        </template>
        <div :class="cn('flex min-h-0 flex-1 flex-col px-3 pb-2', ui?.body)">
          <slot :close="close" :expanded="expanded" />
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
