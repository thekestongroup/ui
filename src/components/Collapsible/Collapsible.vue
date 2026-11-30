<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { CollapsibleContent, CollapsibleRoot, CollapsibleTrigger } from 'reka-ui'
import { ChevronRight } from '@lucide/vue'
import { cn } from '../../lib/cn'

/**
 * A section that opens and closes: "Advanced options", "Customise rules",
 * "How does this work?". The title row is a button; the content shows under
 * it. Closed by default; use `defaultOpen` or `v-model:open`.
 *
 * Built on Reka UI's Collapsible, so the button says whether it's open
 * (aria-expanded) and points at what it opens (aria-controls).
 *
 * Slots: default (the content), title (replaces the title text).
 */
export interface CollapsibleProps {
  /** The title row's text, e.g. "Advanced options". */
  title?: string
  /** Start open (when not using v-model:open). */
  defaultOpen?: boolean
  /** A line between it and what's above, e.g. at the end of a Card's fields. */
  divided?: boolean
  disabled?: boolean
  class?: HTMLAttributes['class']
  /** Extra classes for the parts. */
  ui?: {
    trigger?: HTMLAttributes['class']
    content?: HTMLAttributes['class']
  }
}

const props = defineProps<CollapsibleProps>()
const open = defineModel<boolean | undefined>('open', { default: undefined })

defineSlots<{
  default?(): unknown
  title?(): unknown
}>()
</script>

<template>
  <CollapsibleRoot
    v-model:open="open"
    :default-open="defaultOpen"
    :disabled="disabled"
    :class="cn('flex flex-col', divided && 'border-t border-ink/10', props.class)"
  >
    <!-- The row: a chevron that turns to point down when open, then the title. -->
    <CollapsibleTrigger
      :class="cn(
        'group/collapsible -mx-2 flex items-center gap-2 rounded px-2 py-3 text-left text-sm font-bold text-ink transition-colors',
        'cursor-pointer not-disabled:hover:bg-hover not-disabled:active:bg-pressed disabled:cursor-not-allowed disabled:opacity-40',
        'outline-2 -outline-offset-2 outline-transparent focus-visible:outline-focus',
        ui?.trigger
      )"
    >
      <ChevronRight
        class="size-4 shrink-0 text-ink/65 transition-transform duration-150 group-data-[state=open]/collapsible:rotate-90 motion-reduce:transition-none"
        aria-hidden="true"
      />
      <slot name="title">{{ title }}</slot>
    </CollapsibleTrigger>
    <CollapsibleContent :class="cn('flex flex-col gap-4 pb-3', ui?.content)">
      <slot />
    </CollapsibleContent>
  </CollapsibleRoot>
</template>
