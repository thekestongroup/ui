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
import { cn } from '../../lib/cn'
import { lastInputWasKeyboard, watchInputModality } from '../../lib/inputModality'

/**
 * A panel from the bottom of the screen with a handle at its top, like a
 * phone's sheets: at a lower height (`height`) or, dragging the handle up or
 * tapping it, the full height of the screen; dragging it down again (or
 * tapping) brings it back. Dragged well below its lower height, it closes.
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
/** Whether it's at the full height of the screen. Back to the lower height each time it opens. */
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
  if (!props.modal || !props.dismissible) event.preventDefault()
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
  if (!props.modal) event.preventDefault()
}

// ── Dragging the handle ─────────────────────────────────────────────────────
// While dragging, its height follows the finger (in px); on letting go it
// settles at the lower or full height, whichever it was moved towards (or
// closes, dragged well below the lower height). Moving less than 6px is a
// tap: it switches between the two.
const contentRef = ref<{ $el: HTMLElement }>()
const dragHeight = ref<number>()
let drag: { y: number; start: number; low: number; moved: boolean; last: number; lastY: number; velocity: number } | undefined

function lowPx() {
  const probe = document.createElement('div')
  probe.style.cssText = `position:fixed;visibility:hidden;height:${props.height}`
  document.body.append(probe)
  const h = probe.getBoundingClientRect().height
  probe.remove()
  return h
}

function onPointerDown(event: PointerEvent) {
  const el = contentRef.value?.$el
  if (event.button !== 0 || !el) return
  const start = el.getBoundingClientRect().height
  drag = { y: event.clientY, start, low: lowPx(), moved: false, last: event.timeStamp, lastY: event.clientY, velocity: 0 }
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
  dragHeight.value = Math.max(0, Math.min(window.innerHeight, drag.start - dy))
}
function onPointerUp() {
  const d = drag
  drag = undefined
  if (!d) return
  const h = dragHeight.value
  dragHeight.value = undefined
  if (!d.moved || h === undefined) return // a tap: the click toggles
  suppressClick = true
  const full = window.innerHeight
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
  height: dragHeight.value !== undefined ? `${dragHeight.value}px` : expanded.value ? '100dvh' : props.height
}))

const portalTarget = () =>
  typeof props.portal === 'string' || props.portal instanceof HTMLElement ? props.portal : undefined

const panel = [
  'fixed inset-x-0 bottom-0 z-50 flex max-h-dvh flex-col rounded-t-xl border-t border-ink/10 bg-surface-elevated text-ink shadow-xl outline-none',
  'pb-[env(safe-area-inset-bottom)]',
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
        :class="cn(panel, dragHeight === undefined && 'transition-[height] duration-200 ease-out motion-reduce:transition-none', expanded && dragHeight === undefined && 'rounded-none pt-[env(safe-area-inset-top)]', ui?.content)"
        :style="style"
        @escape-key-down="preventDismiss"
        @interact-outside="onInteractOutside"
        @open-auto-focus="onOpenAutoFocus"
        @close-auto-focus="onCloseAutoFocus"
      >
        <!-- The handle: a bar to drag, and a button (tap, Enter, ↑ / ↓) to
             switch between the lower and full height. Its touch area is the
             panel's whole width and 24px tall; touch-action none so dragging
             it doesn't scroll the page. -->
        <button
          type="button"
          :aria-label="expanded ? t('ui.drawer.shorter') : t('ui.drawer.taller')"
          :aria-expanded="expanded"
          :class="cn(
            'group flex h-6 w-full shrink-0 cursor-grab touch-none items-center justify-center rounded-t-xl outline-none select-none active:cursor-grabbing',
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
