<script setup lang="ts">
import { computed, type Component, type HTMLAttributes } from 'vue'
import { useI18n } from 'vue-i18n'
import { CircleCheck, CircleX, Info, TriangleAlert, X } from '@lucide/vue'
import { cn } from '../../lib/cn'
import Button from '../Button/Button.vue'

/**
 * A message that stays on the page until it's dealt with: a problem to fix,
 * a warning, something that went well, or information people need here.
 * For something that has just happened, use a toast Notification instead.
 *
 * Two appearances:
 * - card (default): a rounded box in the page's flow, e.g. above a form.
 * - banner: full width, no corners, a line under it, e.g. under the Header
 *   for something that affects the whole app ("You're using a support
 *   account").
 *
 * Slots: default (the description, for links or bold text), actions (Buttons
 * on the right; under the text on narrow screens), icon (replaces the icon).
 */
export interface AlertProps {
  type?: 'info' | 'success' | 'warning' | 'error'
  /** The message, in a few words. Bold. */
  title?: string
  /** More detail under the title. Or use the default slot. */
  description?: string
  appearance?: 'card' | 'banner'
  /** A different icon from the type's own. */
  icon?: Component
  /** Show × to close it; emits `dismiss`. */
  dismissible?: boolean
  /**
   * Announce it to screen readers when it appears (or changes). For alerts
   * shown in response to something, e.g. a save that failed. Not for ones
   * that are on the page from the start.
   */
  live?: boolean
  class?: HTMLAttributes['class']
}

const { t } = useI18n()
const props = withDefaults(defineProps<AlertProps>(), {
  type: 'info',
  appearance: 'card'
})

const emit = defineEmits<{ dismiss: [] }>()

defineSlots<{
  default?(): unknown
  actions?(): unknown
  icon?(): unknown
}>()

// The colour is a tint of the type's text colour, so it reads in both modes.
const types = {
  info: { icon: Info, text: 'text-blue-fg', box: 'border-blue-fg/30 bg-blue-fg/8' },
  success: { icon: CircleCheck, text: 'text-green-fg', box: 'border-green-fg/30 bg-green-fg/8' },
  warning: { icon: TriangleAlert, text: 'text-yellow-fg', box: 'border-yellow-fg/40 bg-yellow-fg/10' },
  error: { icon: CircleX, text: 'text-red-fg', box: 'border-red-fg/30 bg-red-fg/8' }
} as const

const look = computed(() => types[props.type])

// Errors interrupt (role=alert); everything else waits its turn (status).
const role = computed(() => (props.live ? (props.type === 'error' ? 'alert' : 'status') : undefined))

const appearances = {
  card: 'rounded-lg border p-4',
  banner: 'border-b px-4 py-3 sm:px-6'
}
</script>

<template>
  <div
    :role="role"
    :class="cn('flex flex-wrap items-start gap-x-3 gap-y-2 text-sm text-ink', appearances[appearance], look.box, props.class)"
  >
    <span :class="cn('flex h-5 shrink-0 items-center', look.text)">
      <slot name="icon">
        <component :is="icon ?? look.icon" class="size-4" aria-hidden="true" />
      </slot>
    </span>
    <div class="flex min-w-0 flex-1 basis-48 flex-col gap-0.5">
      <!-- The type in words for screen readers, as the colour and icon don't say it. -->
      <p v-if="title" class="font-bold">
        <span class="sr-only">{{ t(`ui.alert.${type}`) }}: </span>{{ title }}
      </p>
      <div v-if="description || $slots.default" :class="title ? 'text-ink/80' : ''">
        <span v-if="!title" class="sr-only">{{ t(`ui.alert.${type}`) }}: </span>
        <slot>{{ description }}</slot>
      </div>
    </div>
    <div v-if="$slots.actions" class="flex shrink-0 flex-wrap items-center gap-2 self-center">
      <slot name="actions" />
    </div>
    <Button
      v-if="dismissible"
      variant="ghost"
      size="sm"
      square
      :aria-label="t('ui.alert.dismiss')"
      class="-my-1 -mr-1 shrink-0"
      @click="emit('dismiss')"
    >
      <X />
    </Button>
  </div>
</template>
