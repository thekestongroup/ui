<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogRoot,
  AlertDialogTitle,
  AlertDialogTrigger
} from 'reka-ui'
import { cn } from '../../lib/cn'
import { lastInputWasKeyboard, watchInputModality } from '../../lib/inputModality'
import Button, { type ButtonStatus } from '../Button/Button.vue'

/**
 * "Are you sure?" before something that can't easily be undone: deleting,
 * leaving, removing access. A small panel in the middle of the screen with a
 * title that asks the question, what will happen, and Cancel / the action.
 *
 * Focus starts on Cancel, so pressing Enter by accident doesn't do it.
 * Escape and Cancel close it; clicking outside doesn't (it's a decision).
 * Built on Reka UI's AlertDialog, so it's announced as an alert dialog.
 *
 * Open it with `v-model:open`, or put the button that opens it in the
 * default slot. While `status` is loading, the action shows a spinner and
 * the dialog can't be closed; set it back to idle (and `open` to false) when
 * the work is done.
 *
 * Slots: default (the trigger), description (instead of `description`, for
 * bold text or a list of what will be lost).
 */
export interface ConfirmDialogProps {
  /** The question, e.g. "Delete 3 applications?" */
  title: string
  /** What will happen, and whether it can be undone. */
  description?: string
  /** The action's text: a verb, e.g. "Delete applications". Default "Confirm". */
  confirmLabel?: string
  /** Default "Cancel". */
  cancelLabel?: string
  /** Destroys something: the action is a danger Button. */
  danger?: boolean
  /** Progress of the action, e.g. loading while it runs. */
  status?: ButtonStatus
  /** Text beside the spinner while loading, e.g. "Deleting…". */
  loadingText?: string
  class?: HTMLAttributes['class']
}

const { t } = useI18n()
const props = withDefaults(defineProps<ConfirmDialogProps>(), {
  status: 'idle'
})
const open = defineModel<boolean>('open', { default: false })
const emit = defineEmits<{
  /** The action was pressed. Close it yourself (`open = false`) when it's done. */
  confirm: []
}>()

defineSlots<{
  default?(): unknown
  description?(): unknown
  /** Beside the buttons, on the left (under them on narrow screens), e.g. a quiet link: "Don't ask again". */
  footer?(): unknown
}>()

const busy = computed(() => props.status === 'loading')
const cancelButton = ref<{ $el?: HTMLElement }>()

// Focus starts on Cancel. Its ring only shows if the last thing done was a
// key press, so keyboard users see where they are; after a click or tap, or
// when the dialog opened on its own, it stays hidden until a key is pressed
// (Safari would show it otherwise).
watchInputModality()
const quietFocus = ref(false)
function focusCancel() {
  quietFocus.value = !lastInputWasKeyboard()
  cancelButton.value?.$el?.focus()
}

// Can't be closed while the action runs.
function onOpenChange(value: boolean) {
  if (!value && busy.value) return
  open.value = value
  if (!value) quietFocus.value = false
}
</script>

<template>
  <AlertDialogRoot :open="open" @update:open="onOpenChange">
    <AlertDialogTrigger v-if="$slots.default" as-child>
      <slot />
    </AlertDialogTrigger>
    <AlertDialogPortal>
      <AlertDialogOverlay class="fixed inset-0 z-50 bg-black/40 data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out" />
      <AlertDialogContent
        :class="cn(
          'fixed top-1/2 left-1/2 z-50 flex w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-4',
          'rounded-lg border border-ink/10 bg-surface-elevated p-6 text-ink shadow-xl outline-none [--color-surface:var(--color-surface-raised)]',
          'data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out',
          props.class
        )"
        @escape-key-down="busy && $event.preventDefault()"
        @open-auto-focus.prevent="focusCancel"
        @keydown="quietFocus = false"
      >
        <div class="flex flex-col gap-2">
          <AlertDialogTitle class="text-lg font-bold">{{ title }}</AlertDialogTitle>
          <AlertDialogDescription v-if="description || $slots.description" as="div" class="text-sm text-ink/65">
            <slot name="description">{{ description }}</slot>
          </AlertDialogDescription>
        </div>
        <!-- The footer (if any) on the left, then Cancel and the action on the
             right, all centred on one line; on narrow screens stacked, the
             action on top and the footer last. -->
        <div class="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
          <div class="flex flex-col-reverse gap-2 sm:order-2 sm:ms-auto sm:flex-row sm:justify-end">
            <AlertDialogCancel as-child>
              <Button ref="cancelButton" :disabled="busy" :class="quietFocus && 'outline-transparent!'">{{ cancelLabel ?? t('ui.confirmDialog.cancel') }}</Button>
            </AlertDialogCancel>
            <!-- Not AlertDialogAction's own close: it stays open while the work runs. -->
            <Button
              :variant="danger ? 'danger' : 'primary'"
              :status="status"
              :loading-text="loadingText"
              @click="emit('confirm')"
            >
              {{ confirmLabel ?? t('ui.confirmDialog.confirm') }}
            </Button>
          </div>
          <div v-if="$slots.footer" class="flex justify-center text-sm sm:order-1 sm:justify-start">
            <slot name="footer" />
          </div>
        </div>
      </AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>
