<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue'
import { cn } from '../../lib/cn'
import RelativeTime from '../RelativeTime/RelativeTime.vue'

/**
 * Things that happened, in order, down a line: an incident's updates, an
 * account's history, an application's progress, a changelog. Each has a
 * marker on the line (a dot, or an icon), a title, when, and optionally a
 * description or anything else under it.
 *
 * Newest first for history and logs; oldest first for a process people
 * follow from the start (e.g. an application).
 *
 * Slots, each with `{ item, index }`: marker, title, date, description,
 * content (under the description, e.g. a Button or a quote).
 */
export interface TimelineItem {
  /** What happened, e.g. "Password reset". */
  title: string
  /** More detail, a sentence or two. */
  description?: string
  /**
   * When: a Date is shown as relative time ("2 hours ago", with the full
   * date on hover); a string is shown as it is (e.g. "14:02", "March 2026").
   */
  date?: Date | string
  /** An icon in the marker instead of a dot. */
  icon?: Component
  /** The marker's colour, by meaning, as Badge's. Default basic. */
  color?: 'basic' | 'primary' | 'green' | 'blue' | 'yellow' | 'red'
  /** For v-for; the index is used without one. */
  id?: string | number
}

export interface TimelineProps {
  items: TimelineItem[]
  /** sm for panels and Cards beside others; md (default) for a page. */
  size?: 'sm' | 'md'
  class?: HTMLAttributes['class']
  /** Extra classes for the parts. */
  ui?: {
    item?: HTMLAttributes['class']
    title?: HTMLAttributes['class']
    description?: HTMLAttributes['class']
  }
}

const props = withDefaults(defineProps<TimelineProps>(), { size: 'md' })

defineSlots<{
  marker?(props: { item: TimelineItem; index: number }): unknown
  title?(props: { item: TimelineItem; index: number }): unknown
  date?(props: { item: TimelineItem; index: number }): unknown
  description?(props: { item: TimelineItem; index: number }): unknown
  content?(props: { item: TimelineItem; index: number }): unknown
}>()

// Dots are fills; icons are the -fg colour on a ringed circle.
const dot = { basic: 'bg-ink/45', primary: 'bg-primary', green: 'bg-green', blue: 'bg-blue', yellow: 'bg-yellow', red: 'bg-red' } as const
const fg = {
  basic: 'text-ink/65',
  primary: 'text-primary-fg',
  green: 'text-green-fg',
  blue: 'text-blue-fg',
  yellow: 'text-yellow-fg',
  red: 'text-red-fg'
} as const

const sizes = {
  sm: { marker: 'size-6 [&_svg]:size-3.5', column: 'w-6', gap: 'gap-x-3', item: 'pb-4', text: 'pt-0.5 text-sm', line: 'top-7' },
  md: { marker: 'size-8 [&_svg]:size-4', column: 'w-8', gap: 'gap-x-4', item: 'pb-6', text: 'pt-1.5 text-sm', line: 'top-9' }
} as const

const isDate = (d: TimelineItem['date']): d is Date => d instanceof Date
</script>

<template>
  <ol :class="cn('flex flex-col', props.class)">
    <li
      v-for="(item, index) in items"
      :key="item.id ?? index"
      :class="cn('relative grid grid-cols-[auto_minmax(0,1fr)]', sizes[size].gap, index < items.length - 1 && sizes[size].item, ui?.item)"
    >
      <!-- The line down to the next item, behind the markers. -->
      <span
        v-if="index < items.length - 1"
        :class="cn('absolute bottom-1 w-px -translate-x-1/2 bg-ink/10', sizes[size].line, size === 'sm' ? 'left-3' : 'left-4')"
        aria-hidden="true"
      />

      <div :class="cn('flex justify-center', sizes[size].column)" aria-hidden="true">
        <slot name="marker" :item="item" :index="index">
          <span
            v-if="item.icon"
            :class="cn('flex shrink-0 items-center justify-center rounded-full border border-ink/10 bg-surface', sizes[size].marker, fg[item.color ?? 'basic'])"
          >
            <component :is="item.icon" />
          </span>
          <span v-else :class="cn('flex shrink-0 items-center justify-center', sizes[size].marker)">
            <span :class="cn('size-2.5 rounded-full', dot[item.color ?? 'basic'])" />
          </span>
        </slot>
      </div>

      <div :class="cn('flex min-w-0 flex-col gap-1', sizes[size].text)">
        <div class="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
          <p :class="cn('min-w-0 font-bold text-ink', ui?.title)">
            <slot name="title" :item="item" :index="index">{{ item.title }}</slot>
          </p>
          <span v-if="item.date || $slots.date" class="text-xs whitespace-nowrap text-ink/65">
            <slot name="date" :item="item" :index="index">
              <RelativeTime v-if="isDate(item.date)" :date="item.date" />
              <template v-else>{{ item.date }}</template>
            </slot>
          </span>
        </div>
        <p v-if="item.description || $slots.description" :class="cn('text-ink/65', ui?.description)">
          <slot name="description" :item="item" :index="index">{{ item.description }}</slot>
        </p>
        <slot name="content" :item="item" :index="index" />
      </div>
    </li>
  </ol>
</template>
