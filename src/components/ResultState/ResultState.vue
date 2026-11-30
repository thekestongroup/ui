<script setup lang="ts">
import { onMounted, ref, type Component, type HTMLAttributes } from 'vue'
import { CircleCheck, CircleX, Info, TriangleAlert } from '@lucide/vue'
import { cn } from '../../lib/cn'

/**
 * The end of a task: what happened, and what next. "3 users added", "Nobody
 * was added", "Password changed". A large icon, a heading, a line or two,
 * and actions (e.g. Add more, Done), centred.
 *
 * It usually replaces the form that was just sent, so focus moves to its
 * heading when it appears and screen readers read the outcome. Turn that off
 * with `:focus="false"` when it's on the page from the start.
 *
 * For a list or table with nothing in it, use EmptyState.
 *
 * Slots: description (instead of `description`), default (under the
 * description, e.g. a list of what failed), actions.
 */
export interface ResultStateProps {
  /** success (default), error (nothing happened), warning (partly), info. Sets the icon and its colour. */
  type?: 'success' | 'error' | 'warning' | 'info'
  /** What happened, e.g. "3 users added". */
  title: string
  /** What it means or what to do next. */
  description?: string
  /** A different icon from the type's own. */
  icon?: Component
  /** The heading's level, to fit the page outline. */
  headingLevel?: 1 | 2 | 3
  /** Move focus to the heading when it appears. */
  focus?: boolean
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<ResultStateProps>(), {
  type: 'success',
  headingLevel: 2,
  focus: true
})

defineSlots<{
  default?(): unknown
  description?(): unknown
  actions?(): unknown
}>()

const types = {
  success: { icon: CircleCheck, colour: 'text-green-fg' },
  error: { icon: CircleX, colour: 'text-red-fg' },
  warning: { icon: TriangleAlert, colour: 'text-yellow-fg' },
  info: { icon: Info, colour: 'text-blue-fg' }
} as const

const heading = ref<HTMLElement>()
onMounted(() => {
  if (props.focus) heading.value?.focus()
})
</script>

<template>
  <div :class="cn('flex flex-col items-center gap-2 px-4 py-8 text-center', props.class)">
    <component :is="icon ?? types[type].icon" :class="cn('mb-1 size-10', types[type].colour)" aria-hidden="true" />
    <!-- Focusable only by script, with no ring: it's not a control. -->
    <component :is="`h${headingLevel}`" ref="heading" tabindex="-1" class="text-xl font-bold outline-none">
      {{ title }}
    </component>
    <div v-if="description || $slots.description" class="max-w-prose text-sm text-ink/65">
      <slot name="description">{{ description }}</slot>
    </div>
    <slot />
    <div v-if="$slots.actions" class="mt-3 flex flex-wrap justify-center gap-2">
      <slot name="actions" />
    </div>
  </div>
</template>
