<script setup lang="ts">
import { lastInputWasKeyboard, watchInputModality } from '../../lib/inputModality'
import { useI18n } from 'vue-i18n'
import { computed, ref, useId, watch, type HTMLAttributes } from 'vue'
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogOverlay,
  DialogPortal,
  DialogRoot,
  DialogTitle,
  DialogTrigger,
  type DialogContentProps
} from 'reka-ui'
import { ChevronLeft, ChevronRight, X } from '@lucide/vue'
import { fromToasts } from '../../lib/toasts'
import { cn } from '../../lib/cn'
import ConfirmDialog from '../ConfirmDialog/ConfirmDialog.vue'
import Button, { type ButtonStatus } from '../Button/Button.vue'
import Progress from '../Progress/Progress.vue'

/**
 * A full-height panel that slides in from the side of the screen, e.g. to edit
 * a record without leaving the page. Built on Reka UI's Dialog: focus is kept
 * inside while open, Escape, clicking the overlay and (on a touch screen)
 * swiping it back towards its edge close it, the page behind
 * doesn't scroll, and it is announced as a dialog.
 *
 * Slots: default (the trigger, e.g. a Button), header (replaces title,
 * description and close), title, description, body (the scrolling middle),
 * footer (e.g. Cancel / Save), content (replaces everything inside the panel).
 * Slots that close it get `{ close }`.
 *
 * Multi-step forms: pass `steps` (one name per step) and show the current
 * step's fields in the body slot, which gets `{ step }`. The header shows a
 * segment per step (press a finished one to go back to it), then the title
 * with the step under it (e.g. "Turn on MFA" / "Step 2 of 3 – Enter the
 * code"). Changing step slides the step line, the body and the buttons. The
 * footer gets Cancel / Previous and Next / Finish, unless you fill the footer
 * slot. Enter in a text field presses Next / Finish.
 */
export interface SlideoverProps {
  /** Heading of the panel. Also its accessible name, so always set it (or the title slot). */
  title?: string
  /** Text under the title. */
  description?: string
  /** Edge it slides in from. */
  side?: 'right' | 'left' | 'top' | 'bottom'
  /** Dim the page behind it. */
  overlay?: boolean
  /** Show the × close button in the header. */
  close?: boolean
  /**
   * There are edits that haven't been saved. Closing it then (×, Escape,
   * clicking outside, Cancel, or the slots' `close`) asks "Discard changes?"
   * first, with Keep editing and Discard; Discard emits `discard` and closes.
   * Closing it yourself through v-model:open (e.g. after saving) doesn't ask.
   */
  unsavedChanges?: boolean
  /** Close on Escape and on clicking outside. If false, emits close:prevent instead. */
  dismissible?: boolean
  /** Block interaction with the page behind while open. */
  modal?: boolean
  /** Open when first shown. */
  defaultOpen?: boolean
  /**
   * Where focus goes when it opens:
   * - none (default): the panel itself, so screen readers announce the title
   *   and description and read from the top. Tab then moves to the first
   *   control.
   * - auto: an element marked `autofocus`, else the first form field, else
   *   the × button. On touch screens it skips text fields, so the keyboard
   *   doesn't pop up before the panel has been seen.
   * - close: the × button (or the first button, if there's no ×).
   */
  initialFocus?: 'auto' | 'close' | 'none'
  /** Render at the end of the page (true), inside a given element, or in place (false). */
  portal?: boolean | string | HTMLElement
  /** Passed to Reka's DialogContent. */
  content?: Omit<DialogContentProps, 'as' | 'asChild' | 'forceMount'>
  /** Names of the steps, for a multi-step form. Adds the segments, step name and Previous / Next. */
  steps?: string[]
  /**
   * Checks the current step before moving on (Next) or finishing (Finish).
   * Return false to stay, e.g. after showing field errors. Can be async, e.g.
   * to save on the last step; the button shows a spinner meanwhile.
   */
  validateStep?: (step: number) => boolean | Promise<boolean>
  /** Text of the last step's button. */
  finishLabel?: string
  /** Extra classes for the parts. */
  ui?: {
    overlay?: HTMLAttributes['class']
    content?: HTMLAttributes['class']
    header?: HTMLAttributes['class']
    title?: HTMLAttributes['class']
    body?: HTMLAttributes['class']
    footer?: HTMLAttributes['class']
  }
}

const { t } = useI18n()
const props = withDefaults(defineProps<SlideoverProps>(), {
  side: 'right',
  overlay: true,
  close: true,
  dismissible: true,
  modal: true,
  portal: true,
  initialFocus: 'none'
})

const emit = defineEmits<{
  'close:prevent': []
  /** Closed with unsaved changes, after Discard was chosen. Put the edits back. */
  discard: []
  /** Finish was pressed on the last step and `validateStep` passed. */
  finish: []
}>()

defineSlots<{
  default?(): unknown
  header?(props: { close: () => void }): unknown
  title?(): unknown
  description?(): unknown
  body?(props: { close: () => void; step: number }): unknown
  footer?(props: { close: () => void }): unknown
  content?(props: { close: () => void }): unknown
}>()

/** Whether it is open. Optional: use v-model:open to control it. */
const openModel = defineModel<boolean | undefined>('open', { default: undefined })
const isOpen = ref(openModel.value ?? props.defaultOpen ?? false)
watch(openModel, (value) => {
  if (value !== undefined) isOpen.value = value
})
function setOpen(value: boolean) {
  // Unsaved changes: ask before closing (Reka's open state follows isOpen,
  // so leaving it as it is keeps the panel open).
  if (!value && isOpen.value && props.unsavedChanges) {
    confirmingDiscard.value = true
    return
  }
  isOpen.value = value
  openModel.value = value
}

const confirmingDiscard = ref(false)
function discard() {
  confirmingDiscard.value = false
  emit('discard')
  isOpen.value = false
  openModel.value = false
}
const closePanel = () => setOpen(false)

// ── Swipe to close (touch) ──────────────────────────────────────────────────
// On a touch screen, swipe it back towards its edge (right for one on the
// right, down for one at the bottom…) and it follows your finger; let go a
// third of the way (or with a flick) and it closes, sliding on from where
// it is. Not when it can't be dismissed, nor from fields and sliders.
const contentRef = ref<{ $el: HTMLElement }>()
let swipe: { x: number; y: number; decided: boolean; d: number; at: number; v: number } | undefined
const axis = () => (props.side === 'left' || props.side === 'right' ? 'x' : 'y')
const sign = () => (props.side === 'right' || props.side === 'bottom' ? 1 : -1)
function setTranslate(d: number | undefined) {
  const el = contentRef.value?.$el
  // While it's closed, $el is only a placeholder comment, with no style.
  if (!(el instanceof HTMLElement)) return
  el.style.translate = d === undefined ? '' : axis() === 'x' ? `${d}px 0` : `0 ${d}px`
}
function onSwipeStart(e: TouchEvent) {
  const t = e.touches[0]
  swipe = undefined
  if (!t || e.touches.length > 1 || !props.dismissible || confirmingDiscard.value) return
  if ((e.target as HTMLElement).closest?.('input, textarea, select, [contenteditable="true"], [role="slider"], [data-no-swipe]')) return
  swipe = { x: t.clientX, y: t.clientY, decided: false, d: 0, at: e.timeStamp, v: 0 }
}
function onSwipeMove(e: TouchEvent) {
  const t = e.touches[0]
  if (!swipe || !t) return
  const dx = t.clientX - swipe.x
  const dy = t.clientY - swipe.y
  const [along, across] = axis() === 'x' ? [dx, dy] : [dy, dx]
  if (!swipe.decided) {
    if (Math.hypot(dx, dy) < 10) return
    // Mostly towards its edge: a swipe. Otherwise it's scrolling.
    if (along * sign() <= 0 || Math.abs(along) < Math.abs(across) * 1.5) return void (swipe = undefined)
    swipe.decided = true
  }
  e.preventDefault()
  const d = Math.max(0, along * sign()) * sign()
  const dt = e.timeStamp - swipe.at
  if (dt > 0) swipe.v = (Math.abs(d) - Math.abs(swipe.d)) / dt
  swipe.d = d
  swipe.at = e.timeStamp
  setTranslate(d)
}
function onSwipeEnd() {
  const s = swipe
  swipe = undefined
  if (!s?.decided) return
  const el = contentRef.value?.$el
  const size = el ? (axis() === 'x' ? el.offsetWidth : el.offsetHeight) : 1
  if (Math.abs(s.d) > size / 3 || s.v > 0.5) {
    closePanel()
    // Still open (it asked about unsaved changes): back into place.
    if (isOpen.value) springBack()
  } else springBack()
}
function springBack() {
  const el = contentRef.value?.$el
  if (!el) return
  el.style.transition = 'translate 200ms ease-out'
  setTranslate(0)
  setTimeout(() => {
    el.style.transition = ''
    setTranslate(undefined)
  }, 200)
}
// Opening again: from its usual place.
watch(isOpen, (o) => o && setTranslate(undefined))

// ── Steps ───────────────────────────────────────────────────────────────────
/** Current step, from 0. Optional: use v-model:step to control it. Back to 0 each time it opens. */
const step = defineModel<number>('step', { default: 0 })
watch(isOpen, (open) => {
  if (!open || !props.steps) return
  step.value = 0
  announcement.value = ''
})

const stepCount = computed(() => props.steps?.length ?? 0)
const isLastStep = computed(() => step.value >= stepCount.value - 1)
const nextStatus = ref<ButtonStatus>('idle')

// Screen readers are always told which step they're on:
// - focus moves into the new step's first field (after Enter): its fields are
//   a group named "Step 3 of 4: Contact", read out with the field;
// - otherwise (Next / Previous buttons, touch screens): the same words are
//   announced. Never both, so it isn't read twice.
const stepLabelId = `${useId()}-step`
const stepText = computed(() => (props.steps ? t('ui.slideover.stepOf', { current: step.value + 1, total: stepCount.value, name: props.steps[step.value] }) : ''))
const announcement = ref('')
const body = ref<HTMLElement>()

// Changing step: the step line under the title, the body's content and the
// footer's buttons all slide and fade, one page after the other (mode out-in, so the old and new
// never overlap). Forward (Next) slides left, back slides right; 16px, inside
// the 24px padding, so nothing needs clipping. Fade only with reduced motion.
const direction = ref<'forward' | 'back'>('forward')
const stepTransition = computed(() => {
  const ahead = direction.value === 'forward' ? 'translate-x-4' : '-translate-x-4'
  const behind = direction.value === 'forward' ? '-translate-x-4' : 'translate-x-4'
  return {
    mode: 'out-in' as const,
    enterActiveClass: 'transition duration-200 ease-out motion-reduce:transition-opacity',
    enterFromClass: `opacity-0 motion-reduce:translate-x-0 ${ahead}`,
    // pointer-events-none: a double-click can't press a button on its way out.
    leaveActiveClass: 'pointer-events-none transition duration-150 ease-in motion-reduce:transition-opacity',
    leaveToClass: `opacity-0 motion-reduce:translate-x-0 ${behind}`
  }
})

// The new step's content only arrives once the old one has gone, so goTo
// waits for it before moving focus into it.
let stepEntered: (() => void) | undefined
function onStepEnter() {
  body.value?.scrollTo({ top: 0 })
  stepEntered?.()
  stepEntered = undefined
}

// The footer's buttons are replaced too. If one had focus (Next / Previous),
// the new step's matching button gets it, so keyboard use carries on: Next →
// Next or Finish, Previous → Previous or Cancel.
let buttonToFocus: string | undefined
function onFooterEnter(el: Element) {
  if (!buttonToFocus) return
  el.querySelector<HTMLElement>(`[data-step-button="${buttonToFocus}"]`)?.focus()
  buttonToFocus = undefined
}

async function goTo(index: number) {
  // If focus is in this step's fields (e.g. Enter was pressed in one), they're
  // about to go: carry on in the new step's first control (or the panel, on
  // touch screens, so the keyboard doesn't pop up). Focus on Next / Previous
  // moves to the new step's matching button (onFooterEnter).
  const focusInStep = !!body.value?.contains(document.activeElement)
  const panel = body.value?.closest('[role=dialog]')
  const focusedButton = document.activeElement?.closest<HTMLElement>('[data-step-button]')
  buttonToFocus = focusedButton && panel?.contains(focusedButton) ? focusedButton.dataset.stepButton : undefined
  // A step picked on the progress bar: its button goes once you're on it.
  const fromSegment = !!document.activeElement?.closest('[data-progress-segment]')
  announcement.value = ''
  direction.value = index < step.value ? 'back' : 'forward'
  stepEntered?.()
  const entered = new Promise<void>((resolve) => (stepEntered = resolve))
  step.value = index
  // The new step starts from the top (onStepEnter).
  await entered
  const touch = window.matchMedia('(pointer: coarse)').matches
  const field = focusInStep && !touch ? body.value?.querySelector<HTMLElement>(stepControlSelector) : null
  if (field) {
    field.focus()
    return
  }
  if (focusInStep || fromSegment) body.value?.closest<HTMLElement>('[role=dialog]')?.focus({ preventScroll: true })
  announcement.value = stepText.value
}

async function next() {
  if (nextStatus.value === 'loading') return
  if (props.validateStep) {
    nextStatus.value = 'loading'
    try {
      if (!(await props.validateStep(step.value))) return
    } finally {
      nextStatus.value = 'idle'
    }
  }
  if (isLastStep.value) emit('finish')
  else goTo(step.value + 1)
}

// Enter in a text field moves on, like submitting a form: Next, or Finish on
// the last step. Not in multi-line text, buttons, checkboxes or radios, and
// not when the field used the Enter itself (InputDate's first Enter fills in
// the date it understood).
const skipEnter = 'textarea, [contenteditable="true"], input[type=checkbox], input[type=radio], input[type=button], input[type=submit]'
function onBodyEnter(event: KeyboardEvent) {
  const target = event.target as HTMLElement
  if (!props.steps || event.defaultPrevented || event.isComposing) return
  if (target.tagName !== 'INPUT' || target.closest(skipEnter)) return
  event.preventDefault()
  next()
}

// One outside click can be reported twice by Reka (the press, then focus
// leaving). Both are prevented, but close:prevent is emitted once per attempt.
let lastPrevented = 0
function preventDismiss(event: Event) {
  // Pressing a toast (above everything) isn't pressing outside.
  if (fromToasts(event)) return event.preventDefault()
  if (props.dismissible) return
  event.preventDefault()
  const now = performance.now()
  if (now - lastPrevented > 50) emit('close:prevent')
  lastPrevented = now
}

// ── Initial focus ───────────────────────────────────────────────────────────
// Reka moves focus to the first focusable element (usually ×) unless this
// handler prevents it and focuses something else.
const fieldSelector = [
  'input:not([type=hidden]):not(:disabled)',
  'textarea:not(:disabled)',
  'select:not(:disabled)',
  '[role="spinbutton"]:not([aria-disabled="true"])'
].join(', ')

// The first control of a step: a field, or the selected radio, a checkbox,
// switch or select. (In a radio group, the selected radio.)
const stepControlSelector = [
  fieldSelector,
  '[role="radio"][data-state="checked"]:not(:disabled)',
  '[role="checkbox"]:not(:disabled)',
  '[role="switch"]:not(:disabled)',
  '[role="combobox"]:not(:disabled)'
].join(', ')

watchInputModality()
function onOpenAutoFocus(event: Event) {
  const panel = event.target as HTMLElement
  if (props.initialFocus === 'close') return

  if (props.initialFocus === 'none') {
    event.preventDefault()
    panel.focus({ preventScroll: true })
    return
  }

  // auto
  const marked = panel.querySelector<HTMLElement>('[autofocus], [data-autofocus]')
  const touch = window.matchMedia('(pointer: coarse)').matches
  const field = touch ? null : panel.querySelector<HTMLElement>(fieldSelector)
  const target = marked ?? field
  if (target) {
    event.preventDefault()
    target.focus()
    return
  }
  // Nothing to type in: after a click or tap (or opened on its own), focus
  // the panel itself rather than its first button, so no focus ring shows
  // on, say, Close; Tab goes on from there. After a key, the first button
  // as usual, ring and all.
  if (!lastInputWasKeyboard()) {
    event.preventDefault()
    panel.focus({ preventScroll: true })
  }
}

const portalTarget = () =>
  typeof props.portal === 'string' || props.portal instanceof HTMLElement ? props.portal : undefined

// Position, edge border and slide animation for each side. Full-height on the
// left / right (full width on small screens, up to max-w-md); full-width at
// the top / bottom, as tall as its content.
const sides: Record<NonNullable<SlideoverProps['side']>, string> = {
  right: 'inset-y-0 right-0 w-full max-w-md border-l data-[state=open]:animate-slide-in-right data-[state=closed]:animate-slide-out-right',
  left: 'inset-y-0 left-0 w-full max-w-md border-r data-[state=open]:animate-slide-in-left data-[state=closed]:animate-slide-out-left',
  top: 'inset-x-0 top-0 max-h-full border-b data-[state=open]:animate-slide-in-top data-[state=closed]:animate-slide-out-top',
  bottom: 'inset-x-0 bottom-0 max-h-full border-t data-[state=open]:animate-slide-in-bottom data-[state=closed]:animate-slide-out-bottom'
}

const panel = [
  // Above the page, so lighter than it and its cards; what's on it lighter again.
  'fixed z-50 flex flex-col bg-surface-elevated text-ink border-ink/10 shadow-lg outline-none will-change-transform [contain:layout_style_paint] overscroll-contain [--color-surface:var(--color-surface-raised)]',
  // Reduced motion: fade instead of sliding.
  'motion-reduce:data-[state=open]:animate-fade-in motion-reduce:data-[state=closed]:animate-fade-out'
]
</script>

<template>
  <DialogRoot :open="isOpen" :modal="modal" @update:open="setOpen">
    <DialogTrigger v-if="$slots.default" as-child>
      <slot />
    </DialogTrigger>

    <DialogPortal :disabled="portal === false" :to="portalTarget()">
      <DialogOverlay
        v-if="overlay"
        :class="cn(
          'fixed inset-0 z-50 touch-none overscroll-contain bg-black/40 will-change-[opacity] [contain:strict] data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out',
          ui?.overlay
        )"
      />

      <DialogContent
        ref="contentRef"
        v-bind="content"
        :class="cn(panel, sides[side], ui?.content)"
        @touchstart.passive="onSwipeStart"
        @touchmove="onSwipeMove"
        @touchend="onSwipeEnd"
        @touchcancel="onSwipeEnd"
        @escape-key-down="preventDismiss"
        @interact-outside="preventDismiss"
        @open-auto-focus="onOpenAutoFocus"
      >
        <slot name="content" :close="closePanel">
          <header
            v-if="title || description || close || steps || $slots.header || $slots.title"
            :class="cn('flex flex-col gap-4 border-b border-ink/10 px-6 py-4 pointer-coarse:select-none', ui?.header)"
          >
            <!-- Finished steps can be picked to go back to them. -->
            <Progress
              v-if="steps"
              :label="title ?? t('ui.slideover.steps')"
              segments
              :value="step + 1"
              :max="stepCount"
              :segment-labels="steps"
              :disabled="nextStatus === 'loading'"
              @select="goTo"
            />
            <div class="flex items-start gap-4">
            <slot name="header" :close="closePanel">
              <!-- Just a title: centred on the close button, not at its top. -->
              <div :class="cn('flex min-w-0 flex-1 flex-col gap-1', !(description || $slots.description || steps) && 'self-center')">
                <DialogTitle :class="title || $slots.title ? cn('text-lg', ui?.title) : 'sr-only'">
                  <slot name="title">{{ title }}</slot>
                </DialogTitle>
                <!--
                  Steps: "Step 2 of 4 – Contact" under the title, sliding with
                  the body (stepTransition). The line keeps its height (h-5)
                  while it's briefly empty. Hidden from screen readers, which
                  get "Step 2 of 4: …" instead.
                -->
                <div v-if="steps" class="h-5" aria-hidden="true">
                  <Transition v-bind="stepTransition">
                    <p :key="step" class="truncate text-sm text-ink/65">{{ t('ui.slideover.stepHeading', { current: step + 1, total: stepCount, name: steps[step] }) }}</p>
                  </Transition>
                </div>
                <!-- The step is part of the description, so it's read out with
                     the title when the panel opens. -->
                <DialogDescription
                  v-if="description || $slots.description || steps"
                  as="div"
                  class="flex flex-col gap-1 text-sm text-ink/65"
                >
                  <p v-if="description || $slots.description"><slot name="description">{{ description }}</slot></p>
                  <p v-if="steps" :id="stepLabelId" class="sr-only">{{ stepText }}</p>
                </DialogDescription>
                <p v-if="steps" aria-live="polite" class="sr-only">{{ announcement }}</p>
              </div>
              <!-- A ghost icon Button; the negative margins keep it from making
                   the header taller and line its icon up with the panel edge. -->
              <DialogClose v-if="close" as-child>
                <Button variant="ghost" square :aria-label="t('ui.slideover.close')" class="-my-1.5 -mr-3 shrink-0">
                  <X />
                </Button>
              </DialogClose>
            </slot>
            </div>
          </header>

          <div
            ref="body"
            :role="steps ? 'group' : undefined"
            :aria-labelledby="steps ? stepLabelId : undefined"
            :class="cn('flex-1 overflow-y-auto px-6 py-4', ui?.body)"
            @keydown.enter="onBodyEnter"
          >
            <!-- Steps: the content slides with the step line (stepTransition). -->
            <Transition v-if="steps" v-bind="stepTransition" @enter="onStepEnter">
              <div :key="step">
                <slot name="body" :close="closePanel" :step="step" />
              </div>
            </Transition>
            <slot v-else name="body" :close="closePanel" :step="step" />
          </div>

          <footer
            v-if="$slots.footer || steps"
            :class="cn('flex justify-end gap-2 border-t border-ink/10 px-6 py-4', ui?.footer)"
          >
            <slot name="footer" :close="closePanel">
              <!-- Steps: Cancel or Previous on the left, Next or Finish on the
                   right. They slide with the step (stepTransition); the row
                   keeps a button's height (min-h-9.5) while it's empty. -->
              <div v-if="steps" class="flex min-h-9.5 flex-1">
                <Transition v-bind="stepTransition" @enter="onFooterEnter">
                  <div :key="step" class="flex flex-1 justify-end gap-2">
                    <Button
                      data-step-button="back"
                      class="mr-auto"
                      :disabled="step > 0 && nextStatus === 'loading'"
                      @click="step === 0 ? closePanel() : goTo(step - 1)"
                    >
                      <template v-if="step > 0" #leading><ChevronLeft /></template>
                      {{ step === 0 ? t('ui.slideover.cancel') : t('ui.slideover.previous') }}
                    </Button>
                    <Button data-step-button="next" variant="primary" :status="nextStatus" @click="next">
                      {{ isLastStep ? (finishLabel ?? t('ui.slideover.finish')) : t('ui.slideover.next') }}
                      <template v-if="!isLastStep" #trailing><ChevronRight /></template>
                    </Button>
                  </div>
                </Transition>
              </div>
            </slot>
          </footer>
        </slot>

        <!-- Closing with unsaved changes. Inside the panel, so it stacks above
             it and Escape closes only this. Keep editing is the safe choice. -->
        <ConfirmDialog
          v-if="unsavedChanges || confirmingDiscard"
          v-model:open="confirmingDiscard"
          danger
          :title="t('ui.slideover.discardTitle')"
          :description="t('ui.slideover.discardDescription')"
          :confirm-label="t('ui.slideover.discard')"
          :cancel-label="t('ui.slideover.keepEditing')"
          @confirm="discard"
        />
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
