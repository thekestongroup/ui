<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '../../lib/cn'

/**
 * The first section of a marketing or product page: what it is in a few
 * big words (the page's h1), a sentence on why it matters, and what to do
 * next (one or two Buttons). Optionally a picture: a screenshot, an
 * illustration, beside the text or under it.
 *
 * One per page, at the top. App pages start with a PageHeader instead.
 *
 * Slots: headline (above the title, e.g. a Badge or a link to news), title,
 * description, actions (Buttons), default (the picture).
 */
export interface PageHeroProps {
  /** The page's h1: what it is, in a few words. */
  title?: string
  /** A sentence or two on why it matters. */
  description?: string
  /** A few words above the title, e.g. "New" or the product's name. */
  headline?: string
  /**
   * Where the picture (default slot) goes:
   * - vertical (default): text centred, the picture under it
   * - horizontal: text on the left, the picture on the right (stacked on
   *   narrow screens)
   */
  orientation?: 'vertical' | 'horizontal'
  /** The band's background, edge to edge, as PageSection's. */
  background?: 'none' | 'surface' | 'muted'
  class?: HTMLAttributes['class']
  /** Extra classes for the parts. */
  ui?: {
    container?: HTMLAttributes['class']
    title?: HTMLAttributes['class']
    description?: HTMLAttributes['class']
    actions?: HTMLAttributes['class']
    media?: HTMLAttributes['class']
  }
}

const props = withDefaults(defineProps<PageHeroProps>(), {
  orientation: 'vertical',
  background: 'none'
})

defineSlots<{
  default?(): unknown
  headline?(): unknown
  title?(): unknown
  description?(): unknown
  actions?(): unknown
}>()

const backgrounds = { none: '', surface: 'bg-surface', muted: 'bg-surface-muted' } as const
</script>

<template>
  <section :class="cn('w-full px-4 py-16 sm:px-6 sm:py-24', backgrounds[background], props.class)">
    <div
      :class="
        cn(
          'mx-auto grid w-full max-w-6xl gap-10',
          orientation === 'horizontal' && $slots.default ? 'items-center lg:grid-cols-2 lg:gap-16' : 'justify-items-center',
          ui?.container
        )
      "
    >
      <div
        :class="cn('flex min-w-0 flex-col gap-6', orientation === 'horizontal' ? 'items-start' : 'max-w-3xl items-center text-center')"
      >
        <div v-if="headline || $slots.headline" class="text-sm font-bold text-accent-fg">
          <slot name="headline">{{ headline }}</slot>
        </div>
        <h1
          v-if="title || $slots.title"
          :class="cn('text-4xl font-bold tracking-tight text-balance text-ink sm:text-5xl', ui?.title)"
        >
          <slot name="title">{{ title }}</slot>
        </h1>
        <p v-if="description || $slots.description" :class="cn('max-w-prose text-lg text-pretty text-ink/65', ui?.description)">
          <slot name="description">{{ description }}</slot>
        </p>
        <div
          v-if="$slots.actions"
          :class="cn('mt-2 flex flex-wrap items-center gap-3', orientation === 'vertical' && 'justify-center', ui?.actions)"
        >
          <slot name="actions" />
        </div>
      </div>

      <div v-if="$slots.default" :class="cn('w-full min-w-0', ui?.media)">
        <slot />
      </div>
    </div>
  </section>
</template>
