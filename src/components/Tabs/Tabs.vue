<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue'
import { TabsContent, TabsIndicator, TabsList, TabsRoot, TabsTrigger } from 'reka-ui'
import { cn } from '../../lib/cn'

export interface Tab {
  /** Identifies the tab: v-model's value, and the name of its content slot. */
  value: string
  label: string
  /** A Lucide (or any) icon component, shown before the label. */
  icon?: Component
  disabled?: boolean
}

/**
 * Sections of one page, one shown at a time, e.g. a user's Account and
 * Licences & Apps. Built on Reka UI's Tabs: a tab list (arrow keys move
 * between tabs, Home / End jump), each tab's content in a slot named after
 * its value. Use v-model to know or set the open tab (e.g. to keep it in
 * the URL).
 *
 * A line runs the full width under the tabs (the whole list, not just the
 * tabs), and the open tab's underline sits on it.
 */
export interface TabsProps {
  tabs: Tab[]
  /** The tab list's accessible name, e.g. "User details". */
  label: string
  /**
   * Full-width tabs: they share the width equally, e.g. a feed's "For you"
   * and "Following", or a narrow panel like an emoji picker.
   */
  block?: boolean
  /**
   * The tabs in the middle, each the width of its label (not stretched),
   * e.g. a feed's "For you" and "Following". With `bleed` the line still
   * runs the full width.
   */
  centered?: boolean
  /**
   * On a phone, the tab list runs past the page's padding to the edges of
   * the screen, so its line goes edge to edge (the tabs stay in line with
   * the page). Set `--tabs-bleed` to the page's padding if it isn't 1rem
   * (Tailwind's `p-4`).
   */
  bleed?: boolean
  /**
   * Layout of the parts, e.g. `content: 'min-h-0 flex-1'` for a tab's
   * content to fill a panel of a set height. Space between the tabs and the
   * content: a gap `class` on the Tabs, e.g. `gap-3`.
   */
  ui?: {
    list?: HTMLAttributes['class']
    content?: HTMLAttributes['class']
  }
  class?: HTMLAttributes['class']
}

const props = defineProps<TabsProps>()
/** The open tab's value. Defaults to the first tab. */
const model = defineModel<string>()

defineSlots<Record<string, () => unknown>>()

// Like Sidebar's items: muted until hovered or chosen; the chosen one is
// primary, with a bar under it that slides between tabs.
const trigger = [
  'relative inline-flex h-10 items-center gap-2 px-3 text-sm whitespace-nowrap text-ink/65 outline-none',
  'transition-colors motion-reduce:transition-none',
  '[&_svg]:size-4 [&_svg]:shrink-0',
  // Hover darkens the others; the chosen one keeps its accent colour.
  'not-data-disabled:not-data-[state=active]:hover:text-ink',
  'data-[state=active]:font-bold data-[state=active]:text-accent-fg',
  'focus-visible:rounded focus-visible:ring-2 focus-visible:ring-focus',
  'data-disabled:cursor-not-allowed data-disabled:opacity-40'
]
</script>

<template>
  <TabsRoot
    :model-value="model ?? tabs[0]?.value"
    :class="cn('flex flex-col gap-6', props.class)"
    @update:model-value="model = String($event)"
  >
    <!-- Scrolls sideways on narrow screens rather than wrapping. -->
    <!-- The line: drawn inside (an inset shadow), so it's never clipped and the
         open tab's underline lies on top of it, the full width of the list. -->
    <TabsList :aria-label="label" :class="cn('relative flex shrink-0 overflow-x-auto overflow-y-hidden shadow-[inset_0_-1px_0_0_color-mix(in_oklab,var(--color-ink)_15%,transparent)]', centered && 'justify-center-safe', bleed && 'max-sm:-mx-(--tabs-bleed,1rem) max-sm:px-(--tabs-bleed,1rem)', ui?.list)">
      <TabsTrigger v-for="t in tabs" :key="t.value" :value="t.value" :disabled="t.disabled" :class="cn(trigger, block && 'flex-1 justify-center')">
        <component :is="t.icon" v-if="t.icon" aria-hidden="true" />
        {{ t.label }}
      </TabsTrigger>
      <TabsIndicator
        class="absolute bottom-0 left-0 h-0.5 w-(--reka-tabs-indicator-size) translate-x-(--reka-tabs-indicator-position) rounded-full transition-[width,translate] duration-200 motion-reduce:transition-none"
      >
        <span class="block size-full rounded-full bg-accent" />
      </TabsIndicator>
    </TabsList>
    <TabsContent v-for="t in tabs" :key="t.value" :value="t.value" :class="cn('outline-none', ui?.content)">
      <slot :name="t.value" />
    </TabsContent>
  </TabsRoot>
</template>
