<script setup lang="ts">
import { useId, type HTMLAttributes } from 'vue'
import { cn } from '../../lib/cn'

/**
 * One band of a page: the page's full width, as tall as what's in it. Pages
 * are a stack of sections, one after another: a PageHeader, a Table, an
 * EmptyState, a Timeline, a PageHero on a marketing page. Each section keeps
 * its content to a set width, centred, with the page's side padding, so
 * every page lines up the same way.
 *
 * It can have its own heading (title, description, and actions on the
 * right), or none, e.g. round a PageHeader or a Card.
 *
 * Slots: default (the content), headline (above the title, e.g. a Badge),
 * title, description, actions (beside the heading, or under it when
 * centred).
 */
export interface PageSectionProps {
  /** The section's heading. */
  title?: string
  /** A sentence or two under the title. */
  description?: string
  /** A few words above the title, e.g. "Features". */
  headline?: string
  /** The heading's level, to fit the page outline. Default 2. */
  headingLevel?: 2 | 3 | 4
  /**
   * How wide the content can be:
   * - full: the whole page (tables, dashboards)
   * - wide (default): 72rem, for most pages and marketing sections
   * - narrow: 48rem, for forms, settings and reading
   */
  width?: 'full' | 'wide' | 'narrow'
  /**
   * The space above and below:
   * - none: for a band whose content has its own
   * - sm: app pages: stacked sections are 24px apart (16px on phones),
   *   like Cards, and the first and last are the page's padding from its edges
   * - md (default): 48px / 64px
   * - lg: 64px / 96px, marketing pages
   */
  padding?: 'none' | 'sm' | 'md' | 'lg'
  /** Heading on the left (default, for apps) or centred (marketing). */
  align?: 'start' | 'center'
  /**
   * The band's background, edge to edge:
   * - none (default): the page's
   * - surface: white (dark: the card colour), to set a band apart
   * - muted: a grey band
   */
  background?: 'none' | 'surface' | 'muted'
  /** A line along the top, between it and the section above. */
  divider?: boolean
  /** The element: section (default), or e.g. div, header, footer. */
  as?: string
  class?: HTMLAttributes['class']
  /** Extra classes for the parts. */
  ui?: {
    container?: HTMLAttributes['class']
    header?: HTMLAttributes['class']
    title?: HTMLAttributes['class']
    description?: HTMLAttributes['class']
    actions?: HTMLAttributes['class']
    body?: HTMLAttributes['class']
  }
}

const props = withDefaults(defineProps<PageSectionProps>(), {
  headingLevel: 2,
  width: 'wide',
  padding: 'md',
  align: 'start',
  background: 'none',
  as: 'section'
})

defineSlots<{
  default?(): unknown
  headline?(): unknown
  title?(): unknown
  description?(): unknown
  actions?(): unknown
}>()

const headingId = `${useId()}-title`

const widths = { full: '', wide: 'max-w-6xl', narrow: 'max-w-3xl' } as const
const paddings = { none: '', sm: 'py-2 first:pt-4 last:pb-4 sm:py-3 sm:first:pt-6 sm:last:pb-6', md: 'py-12 sm:py-16', lg: 'py-16 sm:py-24' } as const
const backgrounds = { none: '', surface: 'bg-surface', muted: 'bg-surface-muted' } as const
</script>

<template>
  <component
    :is="as"
    :aria-labelledby="(title || $slots.title) && as === 'section' ? headingId : undefined"
    :class="cn('w-full px-4 sm:px-6', paddings[padding], backgrounds[background], divider && 'border-t border-ink/10', props.class)"
  >
    <div :class="cn('mx-auto flex w-full flex-col', padding === 'lg' ? 'gap-10' : 'gap-6', widths[width], ui?.container)">
      <div
        v-if="title || description || headline || $slots.title || $slots.description || $slots.headline || $slots.actions"
        :class="
          cn(
            'flex gap-x-6 gap-y-4',
            align === 'center' ? 'flex-col items-center text-center' : 'flex-wrap items-end justify-between',
            ui?.header
          )
        "
      >
        <div :class="cn('flex min-w-0 flex-col gap-2', align === 'center' && 'items-center')">
          <div v-if="headline || $slots.headline" class="text-sm font-bold text-accent-fg">
            <slot name="headline">{{ headline }}</slot>
          </div>
          <component
            :is="`h${headingLevel}`"
            v-if="title || $slots.title"
            :id="headingId"
            :class="cn('font-bold text-balance text-ink', padding === 'lg' ? 'text-3xl sm:text-4xl' : 'text-xl', ui?.title)"
          >
            <slot name="title">{{ title }}</slot>
          </component>
          <p
            v-if="description || $slots.description"
            :class="cn('max-w-prose text-pretty text-ink/65', padding === 'lg' ? 'text-lg' : 'text-sm', ui?.description)"
          >
            <slot name="description">{{ description }}</slot>
          </p>
        </div>
        <div v-if="$slots.actions" :class="cn('flex flex-wrap items-center gap-2', ui?.actions)">
          <slot name="actions" />
        </div>
      </div>

      <div v-if="$slots.default" :class="cn('min-w-0', ui?.body)">
        <slot />
      </div>
    </div>
  </component>
</template>
