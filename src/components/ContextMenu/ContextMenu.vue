<script setup lang="ts">
import EmojiText from '../EmojiText/EmojiText.vue'
import type { Component, HTMLAttributes } from 'vue'
import { computed, nextTick, ref, watch } from 'vue'
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuTrigger
} from 'reka-ui'
import { cn } from '../../lib/cn'
import Emoji from '../Emoji/Emoji.vue'
import Tooltip from '../Tooltip/Tooltip.vue'
import { popoverContent } from '../Popover/popover'

export interface ContextMenuItem {
  label: string
  /** A Lucide (or any) icon component, shown before the label. */
  icon?: Component
  /** An emoji, drawn with Twemoji, instead of an icon (e.g. in `quick`). */
  emoji?: string
  /** Called when it's chosen (click, Enter or Space). */
  onSelect?: () => void
  /** Link with a plain <a href>. */
  href?: string
  /** Link through `linkComponent` (e.g. RouterLink), which receives `to`. */
  to?: unknown
  disabled?: boolean
  /** Shown on hover or focus, e.g. why it's turned off. Also read out by screen readers. */
  hint?: string
  /** Can't be undone (Delete): red, after a line of its own. */
  danger?: boolean
  /**
   * Shows the `panel` slot in the menu's place instead of closing it, e.g.
   * "Other emoji…" opening a full emoji picker where the menu was.
   */
  opensPanel?: boolean
}

/**
 * What you can do with something, on right-click (or the keyboard's menu
 * key, or Shift+F10), opening where the pointer is: a message, a file, a row.
 * It looks like `Menu`, and is the same actions: always offer them another
 * way too (a ⋯ `Menu`, a hover bar), since right-clicking isn't discoverable
 * and phones don't have it.
 *
 * Built on Reka UI's ContextMenu: arrow keys move between items, typing
 * jumps to one, Escape closes it. On touch screens it doesn't open (press
 * and hold is the app's, e.g. a Slideover from the bottom) unless `touch`.
 *
 * - `quick`: a row of square choices at the top, e.g. your most-used
 *   reactions. Each needs a `label` for screen readers.
 * - `items`: the actions. Danger items (Delete) go last, after a line.
 * - `panel` slot: shown in the menu's place when an item with `opensPanel`
 *   is chosen, e.g. a full EmojiPicker. Gets `{ close }`.
 */
export interface ContextMenuProps {
  items?: ContextMenuItem[]
  /** A row of square choices above the items, e.g. reactions. */
  quick?: ContextMenuItem[]
  /** Name for the `quick` row, e.g. "Add a reaction". */
  quickLabel?: string
  /** Component used for items with `to`, e.g. RouterLink or NuxtLink. */
  linkComponent?: string | Component
  /** Open with press and hold on touch screens too. */
  touch?: boolean
  /** Don't open; the browser's own menu shows instead. */
  disabled?: boolean
  /** Element wrapping the area (the default slot). Use `as-child` to make the slot's own element the area. */
  as?: string
  asChild?: boolean
  ui?: {
    content?: HTMLAttributes['class']
    panel?: HTMLAttributes['class']
  }
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<ContextMenuProps>(), {
  items: () => [],
  quick: () => [],
  linkComponent: 'a',
  as: 'div'
})

defineSlots<{
  /** The area that right-clicking opens it on. */
  default?(): unknown
  /** Shown in place of the menu after an `opensPanel` item. */
  panel?(props: { close: () => void }): unknown
}>()

/** Whether it's open (it opens itself; close it with v-model:open = false). */
const open = defineModel<boolean>('open', { default: false })
/** Whether the panel slot is showing in place of the menu. */
const panel = ref(false)
watch(open, (o) => {
  if (!o) panel.value = false
})
const close = () => (open.value = false)

const regular = computed(() => props.items.filter((i) => !i.danger))
const danger = computed(() => props.items.filter((i) => i.danger))

const panelEl = ref<HTMLElement>()
function choose(i: ContextMenuItem, event: Event) {
  if (i.opensPanel) {
    event.preventDefault()
    panel.value = true
    // Into the panel: its first field (e.g. search), else the panel itself.
    void nextTick(() => {
      const target = panelEl.value?.querySelector<HTMLElement>('input, textarea, [tabindex]:not([tabindex="-1"]), button')
      ;(target ?? panelEl.value)?.focus()
    })
  }
  i.onSelect?.()
}

// The panel is inside Reka's menu, which jumps to an item when a letter is
// typed and keeps Tab in. Keys typed in the panel are the panel's own (e.g. a
// search box); Escape still closes it.
function panelKeydown(event: KeyboardEvent) {
  if (event.key !== 'Escape') event.stopPropagation()
}

// On touch screens, press and hold is left to the app (the long press never
// fires: Reka's timer is cleared when the finger lifts or moves).
const pressDelay = computed(() => (props.touch ? 700 : 2 ** 31 - 1))
function onContextMenu(event: Event) {
  if (!props.touch && (event as PointerEvent).pointerType === 'touch') event.preventDefault()
}

function tagFor(item: ContextMenuItem) {
  if (item.to !== undefined) return props.linkComponent
  if (item.href !== undefined) return 'a'
  return 'div'
}
function attrsFor(item: ContextMenuItem) {
  if (item.to !== undefined) return { to: item.to }
  if (item.href !== undefined) return { href: item.href }
  return {}
}

// The same rows as Menu: 32px (44px on touch screens), the full width of the
// panel, tinted when highlighted.
const row = [
  'flex min-h-8 pointer-coarse:min-h-11 cursor-pointer items-center gap-2 px-3 py-1.5 text-sm text-ink no-underline outline-none select-none',
  '[&_svg]:size-4 [&_svg]:shrink-0',
  'data-highlighted:bg-selected',
  'data-disabled:cursor-not-allowed data-disabled:opacity-40'
]
// Quick choices: 36px squares, rounded, in a row.
const square = [
  'flex size-9 pointer-coarse:size-11 shrink-0 cursor-pointer items-center justify-center rounded-md text-ink outline-none select-none',
  '[&_svg]:size-5',
  'data-highlighted:bg-selected',
  'data-disabled:cursor-not-allowed data-disabled:opacity-40'
]

// An action that moved focus somewhere (e.g. "Reply" focusing a message
// box): closing the menu leaves it there, not back on what opened the menu.
function keepMovedFocus(e: Event) {
  const a = typeof document !== 'undefined' ? document.activeElement : null
  if (a && a !== document.body && !a.closest('[role="menu"]')) e.preventDefault()
}
</script>

<template>
  <ContextMenuRoot v-model:open="open" :modal="false" :press-open-delay="pressDelay">
    <ContextMenuTrigger :as="as" :as-child="asChild" :disabled="disabled" :class="props.class" @contextmenu="onContextMenu">
      <slot />
    </ContextMenuTrigger>
    <ContextMenuPortal>
      <ContextMenuContent
        @close-auto-focus="keepMovedFocus"
        :collision-padding="8"
        :class="cn(popoverContent, panel ? 'overflow-hidden p-0' : 'min-w-52 overflow-hidden py-1', ui?.content)"
      >
        <div v-if="panel" ref="panelEl" tabindex="-1" :class="cn('outline-none', ui?.panel)" @keydown="panelKeydown">
          <slot name="panel" :close="close" />
        </div>
        <template v-else>
          <div v-if="quick.length" role="group" :aria-label="quickLabel" class="flex gap-0.5 px-1 pb-1">
            <ContextMenuItem
              v-for="q in quick"
              :key="q.label"
              :disabled="q.disabled"
              :aria-label="q.label"
              :title="q.label"
              :class="square"
              @select="choose(q, $event)"
            >
              <Emoji v-if="q.emoji" :emoji="q.emoji" decorative class="size-6" />
              <component :is="q.icon" v-else-if="q.icon" aria-hidden="true" />
            </ContextMenuItem>
          </div>
          <ContextMenuSeparator v-if="quick.length && items.length" class="mb-1 h-px bg-ink/10" />
          <template v-for="(group, g) in [regular, danger]" :key="g">
            <ContextMenuSeparator v-if="g === 1 && group.length && regular.length" class="my-1 h-px bg-ink/10" />
            <Tooltip v-for="i in group" :key="i.label" :text="i.hint" :disabled="!i.hint" side="left">
              <ContextMenuItem
                :as="tagFor(i)"
                v-bind="attrsFor(i)"
                :disabled="i.disabled"
                :aria-description="i.hint"
                :class="cn(row, i.danger && 'text-red-fg')"
                @select="choose(i, $event)"
              >
                <Emoji v-if="i.emoji" :emoji="i.emoji" decorative class="size-4" />
                <component :is="i.icon" v-else-if="i.icon" aria-hidden="true" />
                <EmojiText :text="i.label" :jumbo="false" />
              </ContextMenuItem>
            </Tooltip>
          </template>
        </template>
      </ContextMenuContent>
    </ContextMenuPortal>
  </ContextMenuRoot>
</template>
