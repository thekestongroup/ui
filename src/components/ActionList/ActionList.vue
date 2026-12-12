<script setup lang="ts">
import EmojiText from '../EmojiText/EmojiText.vue'
import type { Component, HTMLAttributes } from 'vue'
import { computed } from 'vue'
import { ChevronRight } from '@lucide/vue'
import { cn } from '../../lib/cn'
import Spinner from '../Spinner/Spinner.vue'
import Tooltip from '../Tooltip/Tooltip.vue'

export interface ActionListItem {
  /** Unique key. Default the label. */
  key?: string
  label: string
  /** A second line, e.g. an email address or a domain. */
  description?: string
  /** An icon before the text (or use the leading slot, e.g. for an Avatar). */
  icon?: Component
  /** Go somewhere through `linkComponent` (e.g. RouterLink), which receives `to`. */
  to?: unknown
  /** Go to a URL. */
  href?: string
  disabled?: boolean
  /**
   * Why it can't be chosen, e.g. "This app doesn't accept personal accounts".
   * The row looks disabled and can't be chosen, but can still be hovered and
   * focused, to show this in a tooltip (screen readers read it with the row).
   */
  disabledReason?: string
  /** The one you're on now (aria-current). */
  current?: boolean
  /** Show a spinner in place of the arrow, e.g. while switching to it. */
  loading?: boolean
  /** A short note at the top right of the row, e.g. "Signed out" or "Needs a code". */
  note?: string
  /** Something that can't be undone, e.g. Delete: red. */
  danger?: boolean
  /** Show (or hide) this row's arrow, whatever the list's `chevron`. */
  chevron?: boolean
}

/**
 * A list of things to pick one of and go to: accounts to switch to,
 * organisations, connected apps. Each row is a single button or link with an
 * optional icon or avatar, a name and a line under it, and an arrow, in a
 * bordered box with lines between rows. `appearance="plain"` drops the box
 * (rows sit straight on the card, with a line under each), for a list that
 * is the main thing on its card, like an account chooser. `inset` runs the
 * rows edge to edge inside a Card with `padding="none"`, lined up with the
 * card's title like an inset Table, e.g. a list of settings to open.
 *
 * Rows without `to` / `href` are buttons that emit `select`.
 *
 * Slots, each given `{ item }`: leading (before the text, e.g. an Avatar),
 * badges (after the name, e.g. "Current"), after (beside the row, outside
 * the button, e.g. a Leave button).
 */
export interface ActionListProps {
  items: ActionListItem[]
  /** What the list is, for screen readers, e.g. "Signed-in accounts". */
  label: string
  /** Component used for rows with `to`, e.g. RouterLink. */
  linkComponent?: string | Component
  /** boxed (default): a bordered box. plain: no box, a line under each row, rows lined up with the text around them. */
  appearance?: 'boxed' | 'plain'
  /**
   * Edge to edge inside a Card with `padding="none"`, like Table's `inset`:
   * a line above the list and under every row, rows padded in line with the
   * card's title, then a little space. Takes the place of `appearance`.
   */
  inset?: boolean
  /** Show the arrow at the end of each row. */
  chevron?: boolean
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<ActionListProps>(), {
  appearance: 'boxed',
  chevron: true
})
const emit = defineEmits<{ select: [item: ActionListItem] }>()

defineSlots<{
  leading?(props: { item: ActionListItem }): unknown
  badges?(props: { item: ActionListItem }): unknown
  after?(props: { item: ActionListItem }): unknown
}>()

function tagFor(item: ActionListItem) {
  if (item.disabled || item.disabledReason) return 'button'
  if (item.to !== undefined) return props.linkComponent ?? 'a'
  if (item.href !== undefined) return 'a'
  return 'button'
}

function attrsFor(item: ActionListItem) {
  if (item.disabled) return { type: 'button', disabled: true }
  // Not `disabled`: a disabled button can't be hovered or focused, so its
  // tooltip would never show.
  if (item.disabledReason) return { type: 'button', 'aria-disabled': 'true' }
  if (item.to !== undefined) return { to: item.to }
  if (item.href !== undefined) return { href: item.href }
  return { type: 'button' }
}

function onClick(item: ActionListItem) {
  if (!item.disabled && !item.disabledReason && item.to === undefined && item.href === undefined) emit('select', item)
}

const lists = {
  boxed: 'divide-y divide-ink/10 overflow-hidden rounded-lg border border-ink/10 bg-surface shadow-xs',
  // No box: a line under every row (the last too), and the rows' padding
  // pulled back so avatars line up with the text above the list.
  plain: '-mx-3 divide-y divide-ink/10 border-b border-ink/10',
  // Inset (in a Card with no padding): lines across the card, the space
  // below the last row its own, so a hovered last row isn't taller.
  inset: 'mb-2 divide-y divide-ink/10 border-y border-ink/10 sm:mb-4'
}
const list = computed(() => lists[props.inset ? 'inset' : props.appearance])
// Rows (and the after slot) in line with the card's title, as Table's inset.
const rowPadding = computed(() => (props.inset ? 'px-4 sm:px-6' : 'px-3'))

// The whole row presses; hover and press tint it, focus rings it inside the box.
const row = [
  'flex min-w-0 flex-1 cursor-pointer items-center gap-3 py-3 text-left text-ink no-underline transition-colors select-none [-webkit-touch-callout:none]',
  'not-disabled:hover:bg-hover not-disabled:active:bg-pressed aria-[current=true]:bg-selected',
  'outline-2 -outline-offset-2 outline-transparent focus-visible:outline-focus',
  // Disabled rows fade, except their note, which often says why (e.g. "Not
  // a Harbour & Home account") and must stay readable.
  'disabled:cursor-not-allowed disabled:[&>:not([data-note])]:opacity-40',
  // The same for rows with a reason (aria-disabled, so the tooltip can show).
  'aria-disabled:cursor-not-allowed aria-disabled:[&>:not([data-note])]:opacity-40 aria-disabled:hover:bg-transparent aria-disabled:active:bg-transparent'
]
</script>

<template>
  <!-- overflow-hidden: the rows' tint follows the rounded corners. -->
  <ul
    :aria-label="label"
    :class="cn('flex flex-col', list, props.class)"
  >
    <li v-for="item in items" :key="item.key ?? item.label" class="flex items-center">
      <Tooltip :text="item.disabledReason" :disabled="!item.disabledReason">
      <component
        :is="tagFor(item)"
        v-bind="attrsFor(item)"
        :aria-current="item.current ? 'true' : undefined"
        :aria-busy="item.loading || undefined"
        :class="[row, rowPadding]"
        @click="onClick(item)"
      >
        <slot name="leading" :item="item">
          <component :is="item.icon" v-if="item.icon" :class="['size-5 shrink-0', item.danger ? 'text-red-fg' : 'text-ink/65']" aria-hidden="true" />
        </slot>
        <span class="flex min-w-0 flex-1 flex-col">
          <span class="flex min-w-0 items-center gap-2">
            <span :class="['truncate text-sm font-bold', item.danger && 'text-red-fg']"><EmojiText :text="item.label" :jumbo="false" /></span>
            <slot name="badges" :item="item" />
          </span>
          <span v-if="item.description" class="truncate text-xs text-ink/65">{{ item.description }}</span>
          <span v-if="item.disabledReason" class="sr-only">{{ item.disabledReason }}</span>
        </span>
        <!-- The note: top right (in the middle when inset, a row's current
             value), read with the row's name. -->
        <span v-if="item.note" data-note :class="['shrink-0 text-xs text-ink/65', inset ? 'self-center' : 'self-start']">{{ item.note }}</span>
        <Spinner v-if="item.loading" size="sm" />
        <ChevronRight v-else-if="(item.chevron ?? chevron) && !item.disabled && !item.disabledReason" class="size-4 shrink-0 text-ink/55" aria-hidden="true" />
      </component>
      </Tooltip>
      <div v-if="$slots.after" :class="['shrink-0 empty:hidden', inset ? 'pr-4 sm:pr-6' : 'pr-3']">
        <slot name="after" :item="item" />
      </div>
    </li>
  </ul>
</template>
