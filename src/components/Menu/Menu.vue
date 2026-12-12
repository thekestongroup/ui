<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue'
import { ChevronRight, Ellipsis } from '@lucide/vue'
import {
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuRoot,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger
} from 'reka-ui'
import { cn } from '../../lib/cn'
import Button from '../Button/Button.vue'
import Tooltip from '../Tooltip/Tooltip.vue'
import { popoverContent } from '../Popover/popover'

export interface MenuItem {
  label: string
  /** A Lucide (or any) icon component, shown before the label. */
  icon?: Component
  /** Called when it's chosen (click, Enter or Space). */
  onSelect?: () => void
  /** Link with a plain <a href>. */
  href?: string
  /** Link through `linkComponent` (e.g. RouterLink), which receives `to`. */
  to?: unknown
  disabled?: boolean
  /**
   * Shown on hover or focus, e.g. why it's turned off: "This message is too
   * old to edit". Also read out by screen readers.
   */
  hint?: string
  /** A second level, opening beside it: e.g. Mute → For 1 hour, For 8 hours… */
  children?: MenuItem[]
}

/**
 * More actions behind a "⋯" button, e.g. on each row of a table: Open,
 * Reset password, Delete… Built on Reka UI's DropdownMenu, so it's a proper
 * menu: arrow keys move between items, typing jumps to one, Escape closes
 * it and focus goes back to the button.
 *
 * Items run `onSelect`, or are links (`href`, or `to` through
 * `linkComponent`), or open a second level of items beside them
 * (`children`; arrow right or hovering opens it).
 */
export interface MenuProps {
  items: MenuItem[]
  /** The button's accessible name, e.g. "Actions for Jo Bloggs". It has no visible text. */
  label: string
  /** The button's size; `sm` in compact tables. */
  size?: 'sm' | 'md'
  /** Component used for items with `to`, e.g. RouterLink or NuxtLink. */
  linkComponent?: string | Component
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<MenuProps>(), {
  size: 'md',
  linkComponent: 'a'
})

function tagFor(item: MenuItem) {
  if (item.to !== undefined) return props.linkComponent
  if (item.href !== undefined) return 'a'
  return 'div'
}

function attrsFor(item: MenuItem) {
  if (item.to !== undefined) return { to: item.to }
  if (item.href !== undefined) return { href: item.href }
  return {}
}

// Like Select's options: 32px rows running the full width of the panel,
// square (the panel keeps its rounded corners), text 12px from the edge,
// tinted when highlighted.
const item = [
  'flex min-h-8 cursor-pointer items-center gap-2 px-3 py-1.5 text-sm text-ink no-underline outline-none select-none',
  '[&_svg]:size-4 [&_svg]:shrink-0',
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
  <DropdownMenuRoot :modal="false">
    <DropdownMenuTrigger as-child>
      <Button variant="ghost" square :size="size" :aria-label="label" :class="props.class">
        <Ellipsis />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent
        @close-auto-focus="keepMovedFocus"
        align="end"
        :side-offset="4"
        :collision-padding="8"
        :class="cn(popoverContent, 'min-w-48 overflow-hidden py-1')"
      >
        <template v-for="i in items" :key="i.label">
        <DropdownMenuSub v-if="i.children?.length">
          <DropdownMenuSubTrigger :disabled="i.disabled" :class="cn(item, 'data-[state=open]:bg-selected')">
            <component :is="i.icon" v-if="i.icon" aria-hidden="true" />
            <span class="flex-1">{{ i.label }}</span>
            <ChevronRight class="text-ink/55" aria-hidden="true" />
          </DropdownMenuSubTrigger>
          <DropdownMenuPortal>
            <DropdownMenuSubContent :side-offset="4" :collision-padding="8" :class="cn(popoverContent, 'min-w-44 overflow-hidden py-1')">
              <DropdownMenuItem
                v-for="c in i.children"
                :key="c.label"
                :as="tagFor(c)"
                v-bind="attrsFor(c)"
                :disabled="c.disabled"
                :class="item"
                @select="c.onSelect?.()"
              >
                <component :is="c.icon" v-if="c.icon" aria-hidden="true" />
                {{ c.label }}
              </DropdownMenuItem>
            </DropdownMenuSubContent>
          </DropdownMenuPortal>
        </DropdownMenuSub>
        <Tooltip v-else :text="i.hint" :disabled="!i.hint" side="left">
          <DropdownMenuItem
            :as="tagFor(i)"
            v-bind="attrsFor(i)"
            :disabled="i.disabled"
            :aria-description="i.hint"
            :class="item"
            @select="i.onSelect?.()"
          >
            <component :is="i.icon" v-if="i.icon" aria-hidden="true" />
            {{ i.label }}
          </DropdownMenuItem>
        </Tooltip>
        </template>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
