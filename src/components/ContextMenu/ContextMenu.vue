<script setup lang="ts">
import EmojiText from '../EmojiText/EmojiText.vue'
import type { Component, HTMLAttributes } from 'vue'
import { computed, nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import {
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuPortal,
  ContextMenuRoot,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger
} from 'reka-ui'
import { ArrowLeft, ChevronRight } from '@lucide/vue'
import { cn } from '../../lib/cn'
import Emoji from '../Emoji/Emoji.vue'
import Tooltip from '../Tooltip/Tooltip.vue'
import ActionList, { type ActionListItem } from '../ActionList/ActionList.vue'
import Button from '../Button/Button.vue'
import Drawer from '../Drawer/Drawer.vue'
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
  /** Ringed, as the one that's set, e.g. your double-tap reaction (say so in `label`). */
  current?: boolean
  /**
   * In the phone drawer, pressing and holding it does this instead of
   * choosing it, e.g. making an emoji your double-tap reaction.
   */
  onHold?: () => void
  /**
   * A second level: beside it in the menu (arrow right or hovering opens
   * it), or in the drawer's place with a back button. E.g. Mute → For 1 hour…
   */
  children?: ContextMenuItem[]
}

/**
 * What you can do with something: right-click it (or the keyboard's menu
 * key, or Shift+F10) and a menu opens where the pointer is; on a phone,
 * press and hold it and the same things open in a Drawer from the bottom.
 * A message, a chat, a file, a row. Always offer them another way too (a ⋯
 * `Menu`, a hover bar), since neither is discoverable.
 *
 * Built on Reka UI's ContextMenu: arrow keys move between items, typing
 * jumps to one, Escape closes it. Pressing and holding doesn't select text
 * in the area or show the phone's own menu (callout); `touch: false` leaves
 * press and hold alone.
 *
 * `canOpen(event)`: return false to not open for where it was clicked or
 * held (a link, a picture: right-click shows the browser's own menu), or
 * note which thing it was, for one menu over a whole list.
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
  /** Press and hold on a touch screen opens it, in a drawer. Default true. */
  touch?: boolean
  /** Called before it opens; false: it doesn't (right-click shows the browser's menu). */
  canOpen?: (event: PointerEvent | MouseEvent) => boolean | void
  /** The drawer's name, shown at its top on a phone, e.g. "Message from Sam". */
  title?: string
  /** A line under the `quick` row in the drawer, e.g. what holding one does. */
  quickHint?: string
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
  as: 'div',
  touch: true
})
const { t } = useI18n()

defineSlots<{
  /** The area that right-clicking opens it on. */
  default?(): unknown
  /** Shown in place of the menu after an `opensPanel` item. */
  panel?(props: { close: () => void; back: () => void; drawer: boolean }): unknown
  /**
   * Under the `quick` row in the drawer, in place of `quickHint`: e.g.
   * "Double-tap a message to ❤️ Edit", where Edit calls `openPanel`.
   */
  'quick-hint'?(props: { openPanel: () => void; close: () => void }): unknown
}>()

/** Whether it's open, as a menu or a drawer (it opens itself; close it with v-model:open = false). */
const open = defineModel<boolean>('open', { default: false })
/** Opened by press and hold: a drawer, not a menu. */
const inDrawer = ref(false)
const menuOpen = computed({
  get: () => open.value && !inDrawer.value,
  set: (o) => {
    if (o) inDrawer.value = false
    open.value = o
  }
})
const drawerOpen = computed({
  get: () => open.value && inDrawer.value,
  set: (o) => (open.value = o)
})
/** Whether the panel slot is showing in place of the menu. */
const panel = ref(false)
/** In the drawer: the item whose second level is showing. */
const level = ref<ContextMenuItem>()
watch(open, (o) => {
  if (!o) {
    panel.value = false
    level.value = undefined
  }
})
const close = () => (open.value = false)
/** Shows the panel slot in the menu's (or drawer's) place; `back` returns. */
const openPanel = () => (panel.value = true)
const back = () => (panel.value = false)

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

// Right-click: the menu, unless canOpen says no (then nothing stops the
// browser's own). A long press on a touch screen (Android sends contextmenu
// for it) is ours below, in a drawer, so Reka's menu doesn't open for it.
const isTouch = (e: Event) => (e as PointerEvent).pointerType === 'touch'
// One inside another (a person's name in a message): the innermost one is
// the one for where it was pressed; the outer ones leave it alone.
const forInner = (e: Event) => (e.target as Element | null)?.closest?.('[data-context-menu]') !== e.currentTarget
function onContextMenu(event: MouseEvent) {
  if (forInner(event)) return
  if (isTouch(event) || held) {
    event.preventDefault()
    event.stopImmediatePropagation()
    return
  }
  if (props.canOpen?.(event) === false) return event.stopImmediatePropagation()
  inDrawer.value = false
}

// Press and hold (touch): half a second without moving opens the drawer.
const HOLD = 500
let hold: { timer: ReturnType<typeof setTimeout>; x: number; y: number } | undefined
let held = false
function onPointerDown(event: PointerEvent) {
  cancelHold()
  held = false
  if (!props.touch || props.disabled || !isTouch(event) || forInner(event)) return
  hold = {
    x: event.clientX,
    y: event.clientY,
    timer: setTimeout(() => {
      hold = undefined
      if (props.canOpen?.(event) === false) return
      held = true
      // The finger's still down as the drawer opens under it: nothing gets
      // selected (the phone would start selecting what it's on).
      window.getSelection()?.removeAllRanges()
      navigator.vibrate?.(10)
      inDrawer.value = true
      open.value = true
    }, HOLD)
  }
}
function onPointerMove(event: PointerEvent) {
  if (hold && Math.hypot(event.clientX - hold.x, event.clientY - hold.y) > 10) cancelHold()
}
function cancelHold() {
  if (hold) clearTimeout(hold.timer)
  hold = undefined
}
function onPointerUp() {
  cancelHold()
  // Only the click from this finger lifting is swallowed, not a later one.
  if (held) setTimeout(() => (held = false), 400)
}
// The finger lifting after a hold isn't a tap on what's under it.
function onClickCapture(event: MouseEvent) {
  if (!held) return
  held = false
  event.preventDefault()
  event.stopPropagation()
}
onBeforeUnmount(cancelHold)

// ── The drawer ──
// Quick choices: tap to choose; hold one that has onHold to do that instead.
let quickTimer: ReturnType<typeof setTimeout> | undefined
let quickHeld = false
function quickDown(q: ContextMenuItem) {
  quickHeld = false
  clearTimeout(quickTimer)
  if (!q.onHold) return
  quickTimer = setTimeout(() => {
    quickHeld = true
    navigator.vibrate?.(10)
    q.onHold?.()
  }, HOLD)
}
const quickUp = () => clearTimeout(quickTimer)
function quickTap(q: ContextMenuItem, event: Event) {
  if (quickHeld) return void (quickHeld = false)
  drawerChoose(q, event)
}
function drawerChoose(i: ContextMenuItem, event: Event) {
  if (i.disabled) return
  if (i.children?.length) return void (level.value = i)
  if (i.opensPanel) {
    panel.value = true
    i.onSelect?.()
    return
  }
  close()
  choose(i, event)
}
// The drawer's as tall as what's in it (at most most of the screen), not
// half the screen for two rows.
const drawerBody = ref<HTMLElement>()
const drawerHeight = ref<string>()
let fits: ResizeObserver | undefined
watch(panel, (p) => p && inDrawer.value && (drawerHeight.value = '75dvh'))
watch(drawerBody, (el) => {
  fits?.disconnect()
  if (!el || typeof ResizeObserver === 'undefined') return
  fits = new ResizeObserver(() => {
    // A panel fills the drawer: most of the screen, and all of it dragged up.
    if (panel.value) return void (drawerHeight.value = '75dvh')
    const panelEl = el.closest<HTMLElement>('[role="dialog"]')
    const body = el.parentElement
    if (!panelEl || !body) return
    // The handle and title, the body's padding, and what's in it.
    const pad = parseFloat(getComputedStyle(body).paddingBottom) || 0
    const need = panelEl.getBoundingClientRect().height - body.clientHeight + el.offsetHeight + pad
    drawerHeight.value = `min(${Math.ceil(need)}px, 85dvh)`
  })
  fits.observe(el)
})
onBeforeUnmount(() => fits?.disconnect())

// Edit…; then danger (Delete), each a box of rows.
const drawerGroups = computed(() =>
  (level.value ? [level.value.children ?? []] : [regular.value, danger.value])
    .filter((g) => g.length)
    .map((g) =>
      g.map(
        (i): ActionListItem => ({
          key: i.label,
          label: i.label,
          icon: i.icon,
          to: i.to,
          href: i.href,
          danger: i.danger,
          disabled: i.disabled && !i.hint,
          disabledReason: i.disabled ? i.hint : undefined,
          chevron: !!i.children?.length
        })
      )
    )
)
function drawerSelect(item: ActionListItem, event?: Event) {
  const i = (level.value?.children ?? props.items).find((x) => x.label === item.key)
  if (i) drawerChoose(i, event ?? new Event('select'))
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

// The same rows as Menu: 32px, the full width of the
// panel, tinted when highlighted.
const row = [
  'flex min-h-8 cursor-pointer items-center gap-2 px-3 py-1.5 text-sm text-ink no-underline outline-none select-none',
  '[&_svg]:size-4 [&_svg]:shrink-0',
  'data-highlighted:bg-selected',
  'data-disabled:cursor-not-allowed data-disabled:opacity-40'
]
// Quick choices: 36px squares, rounded, in a row.
const square = [
  'flex size-9 shrink-0 cursor-pointer items-center justify-center rounded text-ink outline-none select-none',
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
  <ContextMenuRoot v-model:open="menuOpen" :modal="false" :press-open-delay="2 ** 31 - 1">
    <ContextMenuTrigger
      :as="as"
      :as-child="asChild"
      :disabled="disabled"
      :class="cn(touch && !disabled && 'pointer-coarse:select-none pointer-coarse:[-webkit-touch-callout:none]', props.class)"
      data-context-menu
      @contextmenu.capture="onContextMenu"
      @pointerdown="onPointerDown"
      @pointermove="onPointerMove"
      @pointerup="onPointerUp"
      @pointercancel="cancelHold"
      @click.capture="onClickCapture"
    >
      <slot />
    </ContextMenuTrigger>
    <ContextMenuPortal>
      <ContextMenuContent
        @close-auto-focus="keepMovedFocus"
        :collision-padding="8"
        :class="cn(popoverContent, panel ? 'overflow-hidden p-0' : 'min-w-52 overflow-hidden py-1', ui?.content)"
      >
        <div v-if="panel" ref="panelEl" tabindex="-1" :class="cn('outline-none', ui?.panel)" @keydown="panelKeydown">
          <slot name="panel" :close="close" :back="back" :drawer="false" />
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
            <template v-for="i in group" :key="i.label">
            <ContextMenuSub v-if="i.children?.length">
              <ContextMenuSubTrigger :disabled="i.disabled" :class="cn(row, 'data-[state=open]:bg-selected')">
                <Emoji v-if="i.emoji" :emoji="i.emoji" decorative class="size-4" />
                <component :is="i.icon" v-else-if="i.icon" aria-hidden="true" />
                <EmojiText :text="i.label" :jumbo="false" class="flex-1" />
                <ChevronRight class="text-ink/55" aria-hidden="true" />
              </ContextMenuSubTrigger>
              <ContextMenuPortal>
                <ContextMenuSubContent :side-offset="4" :collision-padding="8" :class="cn(popoverContent, 'min-w-44 overflow-hidden py-1')">
                  <ContextMenuItem v-for="c in i.children" :key="c.label" :disabled="c.disabled" :class="row" @select="choose(c, $event)">
                    <component :is="c.icon" v-if="c.icon" aria-hidden="true" />
                    <EmojiText :text="c.label" :jumbo="false" />
                  </ContextMenuItem>
                </ContextMenuSubContent>
              </ContextMenuPortal>
            </ContextMenuSub>
            <Tooltip v-else :text="i.hint" :disabled="!i.hint" side="left">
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
        </template>
      </ContextMenuContent>
    </ContextMenuPortal>
  </ContextMenuRoot>

  <!-- Press and hold on a phone: the same, in a drawer from the bottom. -->
  <Drawer v-if="touch" v-model:open="drawerOpen" :title="title ?? t('ui.contextMenu.title')" :show-title="!!title" :height="drawerHeight">
    <!-- The panel (e.g. an emoji picker) fills the drawer, whatever its height. -->
    <div ref="drawerBody" :class="panel ? 'flex min-h-0 flex-1 flex-col pb-2' : 'flex flex-col gap-4 pb-2'">
      <div v-if="panel" :class="cn('flex min-h-0 flex-1 flex-col', ui?.panel)">
        <slot name="panel" :close="close" :back="back" :drawer="true" />
      </div>
      <template v-else>
        <!-- A second level: back to the first. -->
        <div v-if="level" class="-mb-2 flex items-center gap-2">
          <Button variant="ghost" size="sm" square :aria-label="t('ui.contextMenu.back')" @click="level = undefined"><ArrowLeft /></Button>
          <span class="font-bold select-none">{{ level.label }}</span>
        </div>
        <div v-if="quick.length && !level">
          <!-- One row of squares sharing the width. -->
          <div role="group" :aria-label="quickLabel" class="flex gap-2">
            <Button
              v-for="q in quick"
              :key="q.label"
              size="lg"
              :disabled="q.disabled"
              :aria-label="q.label"
              :class="cn('aspect-square h-auto min-w-0 flex-1 px-0 text-ink/65 [&_svg]:size-7', q.current && 'ring-2 ring-accent ring-inset')"
              @pointerdown="quickDown(q)"
              @pointerup="quickUp"
              @pointercancel="quickUp"
              @pointerleave="quickUp"
              @contextmenu.prevent
              @click="quickTap(q, $event)"
            >
              <Emoji v-if="q.emoji" :emoji="q.emoji" decorative class="size-7" />
              <component :is="q.icon" v-else-if="q.icon" aria-hidden="true" />
            </Button>
          </div>
          <div v-if="$slots['quick-hint']" class="mt-3 flex items-center justify-center gap-1.5 text-sm text-ink/65">
            <slot name="quick-hint" :open-panel="openPanel" :close="close" />
          </div>
          <p v-else-if="quickHint" class="mt-2 text-xs text-ink/65">{{ quickHint }}</p>
        </div>
        <!-- Links go themselves; the drawer closes as they do. -->
        <ActionList
          v-for="(g, n) in drawerGroups"
          class="rounded"
          @click.capture="(e: MouseEvent) => (e.target as HTMLElement).closest('a[href]') && close()"
          :key="n"
          :items="g"
          :label="title ?? t('ui.contextMenu.title')"
          :link-component="linkComponent"
          :chevron="false"
          @select="drawerSelect"
        />
      </template>
    </div>
  </Drawer>
</template>
