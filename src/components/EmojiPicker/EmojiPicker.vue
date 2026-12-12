<script lang="ts">
import { ref as moduleRef } from 'vue'

/**
 * The skin tone chosen in any EmojiPicker: 0 default (yellow), 1 light … 5
 * dark. Kept on this device.
 */
export const emojiSkin = moduleRef<number>(
  typeof localStorage === 'undefined' ? 0 : Number(localStorage.getItem('keston-ui:emoji-skin')) || 0
)
</script>

<script setup lang="ts">
import { Apple, Car, Clock, Delete, Flag, Lightbulb, Search, Smile, Trees, Trophy, Heart } from '@lucide/vue'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch, type Component, type HTMLAttributes } from 'vue'
import { useI18n } from 'vue-i18n'
import { cn } from '../../lib/cn'
import { emojiCategories, loadEmoji, searchEmoji, type EmojiCategory, type EmojiInfo } from '../../emoji'
import Button from '../Button/Button.vue'
import Emoji from '../Emoji/Emoji.vue'
import Input from '../Input/Input.vue'
import Popover from '../Popover/Popover.vue'
import Spinner from '../Spinner/Spinner.vue'

/**
 * Pick an emoji, like Discord's picker: search by name (":joy:", "laugh"),
 * categories down the side, your recent ones first, a skin tone, and the
 * hovered emoji's name along the bottom. Drawn with Twemoji, so it looks the
 * same on every device.
 *
 * Arrow keys move around the grid; Enter picks.
 *
 * On a phone, use `nav="bottom"` (categories along the bottom, bigger emoji,
 * like Discord's app) and `backspace` for a delete key at the end of that
 * row, when it stands in for the keyboard.
 */
export interface EmojiPickerProps {
  /** Emoji used lately (most used first), shown at the top as "Frequently used". */
  recent?: string[]
  /** Only these emoji may be picked (e.g. an organisation's set list). */
  only?: string[]
  /** Where the categories go: down the side (computers) or along the bottom (phones). */
  nav?: 'side' | 'bottom'
  /** A delete key at the end of the bottom row (emits `backspace`). */
  backspace?: boolean
  /**
   * No space at the sides of the search box, for a panel that has its own
   * (e.g. a popover with padding, under other controls it lines up with).
   */
  flush?: boolean
  /**
   * Put the cursor in the search box when it opens, so typing searches
   * (e.g. picking a reaction). Not on touch screens, where it would bring up
   * the keyboard over the emoji.
   */
  autofocus?: boolean
  /**
   * Space around the search box and emoji: `sm` (8px, the default) or `md`
   * (12px). In a popover with no padding of its own, `md` keeps the content
   * well in while the lines between parts still reach the edges.
   */
  gutter?: 'sm' | 'md'
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<EmojiPickerProps>(), { nav: 'side', gutter: 'sm' })
const emit = defineEmits<{
  /** An emoji was picked (in the chosen skin tone), with its main name, e.g. ("😂", "joy"). */
  pick: [emoji: string, name: string]
  /** The delete key (with `backspace`) was pressed. */
  backspace: []
}>()
const { t } = useI18n()

const all = ref<EmojiInfo[]>()
onMounted(async () => {
  all.value = await loadEmoji()
})

const query = ref('')
const hovered = ref<EmojiInfo>()

const allowed = computed(() => {
  const list = all.value ?? []
  if (!props.only) return list
  const only = new Set(props.only)
  return list.filter((e) => only.has(e.emoji) || e.skins?.some((s) => only.has(s)))
})

const icons: Record<EmojiCategory | 'recent', Component> = {
  recent: Clock,
  people: Smile,
  nature: Trees,
  food: Apple,
  activities: Trophy,
  travel: Car,
  objects: Lightbulb,
  symbols: Heart,
  flags: Flag,
}

interface Section {
  id: EmojiCategory | 'recent' | 'results'
  title: string
  items: EmojiInfo[]
}
const sections = computed<Section[]>(() => {
  const list = allowed.value
  if (query.value.trim()) return [{ id: 'results', title: t('ui.emojiPicker.results'), items: searchEmoji(list, query.value) }]
  const out: Section[] = []
  if (props.recent?.length) {
    const by = new Map(list.map((e) => [e.emoji, e]))
    const items = props.recent.map((r) => by.get(r) ?? list.find((e) => e.skins?.includes(r))).filter((e): e is EmojiInfo => !!e)
    if (items.length) out.push({ id: 'recent', title: t('ui.emojiPicker.recent'), items: items.slice(0, 18) })
  }
  for (const c of emojiCategories) {
    const items = list.filter((e) => e.category === c)
    if (items.length) out.push({ id: c, title: t(`ui.emojiPicker.categories.${c}`), items })
  }
  return out
})

// In the chosen skin tone, where it has them.
const shown = (e: EmojiInfo) => (emojiSkin.value && e.skins ? (e.skins[emojiSkin.value - 1] ?? e.emoji) : e.emoji)

function pick(e: EmojiInfo) {
  emit('pick', shown(e), e.names[0]!)
}

// ── Skin tone ───────────────────────────────────────────────────────────────
const tones = ['✋', '✋🏻', '✋🏼', '✋🏽', '✋🏾', '✋🏿']
function setSkin(i: number, close: () => void) {
  emojiSkin.value = i
  localStorage.setItem('keston-ui:emoji-skin', String(i))
  close()
}

// ── Categories down the side ────────────────────────────────────────────────
const scroller = ref<HTMLElement>()
const searchBox = ref<HTMLElement>()
// Typing goes straight into the search (after the popover or menu that
// holds it has put focus where it wants).
onMounted(() => {
  if (!props.autofocus || typeof window === 'undefined' || !window.matchMedia('(pointer: fine)').matches) return
  requestAnimationFrame(() => searchBox.value?.querySelector('input')?.focus())
})
const current = ref<Section['id']>()
// Where a section starts in the scrolling list, measured on screen: offsetTop
// counts from whichever parent is positioned, which differs in a popover and
// a drawer (in a drawer it was a section early: Food landed on Nature).
function topIn(box: HTMLElement, el: HTMLElement) {
  return el.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop
}
async function jump(id: Section['id']) {
  // Drawn up to there (and the one after), so it lands in the right place.
  const at = sections.value.findIndex((s) => s.id === id)
  for (const s of sections.value.slice(0, at + 2)) drawn.value.add(s.id)
  await nextTick()
  const el = scroller.value?.querySelector<HTMLElement>(`[data-section="${id}"]`)
  const box = scroller.value
  current.value = id
  if (!el || !box) return
  // Glides there (instantly with reduced motion). Its button stays lit on
  // the way, rather than each section passed lighting up in turn.
  const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  gliding = smooth
  clearTimeout(glideEnd)
  box.scrollTo({ top: topIn(box, el), behavior: smooth ? 'smooth' : 'auto' })
  if (smooth) {
    box.addEventListener('scrollend', stopGliding, { once: true })
    // Browsers without scrollend.
    glideEnd = setTimeout(stopGliding, 1200)
  }
}
let gliding = false
let glideEnd: ReturnType<typeof setTimeout> | undefined
function stopGliding() {
  clearTimeout(glideEnd)
  gliding = false
}

// ── Drawn as they come near: nearly 2,000 emoji at once is slow on a phone.
// The rest keep their space (worked out from the width), so nothing jumps.
const drawn = ref(new Set<Section['id']>())
const width = ref(0)
let sizes: ResizeObserver | undefined
onMounted(() => {
  if (!scroller.value) return
  sizes = new ResizeObserver(() => (width.value = scroller.value?.clientWidth ?? 0))
  sizes.observe(scroller.value)
})
onBeforeUnmount(() => sizes?.disconnect())
const isDrawn = (s: Section, i: number) => s.id === 'results' || i < 2 || drawn.value.has(s.id)
function space(s: Section) {
  const min = nav.value === 'bottom' ? 44 : 36
  const w = Math.max(width.value - 16, min)
  const cols = Math.floor(w / min)
  return `${Math.ceil(s.items.length / cols) * (w / cols)}px`
}
function drawNear() {
  const box = scroller.value
  if (!box) return
  const below = box.scrollTop + box.clientHeight + 600
  for (const el of box.querySelectorAll<HTMLElement>('[data-section]')) {
    if (topIn(box, el) < below) drawn.value.add(el.dataset.section as Section['id'])
  }
}
const nav = computed(() => props.nav)

function onScroll() {
  drawNear()
  const box = scroller.value
  if (!box || gliding) return
  let at: Section['id'] | undefined
  for (const el of box.querySelectorAll<HTMLElement>('[data-section]')) {
    if (topIn(box, el) <= box.scrollTop + 8) at = el.dataset.section as Section['id']
  }
  current.value = at
}
watch(query, () => {
  if (scroller.value) scroller.value.scrollTop = 0
})

// ── Keyboard: one tab stop for the grid, arrows move ─────────────────────────
const focusAt = ref(0)
const flat = computed(() => sections.value.flatMap((s) => s.items.map((e) => ({ section: s.id, e }))))
watch(flat, () => (focusAt.value = 0))
function buttons() {
  return [...(scroller.value?.querySelectorAll<HTMLButtonElement>('[data-emoji]') ?? [])]
}
function onKeydown(ev: KeyboardEvent) {
  const list = buttons()
  const i = list.indexOf(document.activeElement as HTMLButtonElement)
  if (i < 0) return
  // How many fit on a row: the buttons level with this one.
  const top = list[i]!.offsetTop
  const cols = list.filter((b) => b.offsetTop === top).length || 1
  const to = { ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + cols, ArrowUp: i - cols, Home: 0, End: list.length - 1 }[ev.key]
  if (to === undefined) return
  ev.preventDefault()
  const n = Math.min(Math.max(to, 0), list.length - 1)
  focusAt.value = n
  void nextTick(() => list[n]?.focus())
}
function enterGrid() {
  void nextTick(() => buttons()[0]?.focus())
}
</script>

<template>
  <!-- Not overflow-hidden: the search box's focus ring reaches past its edges. -->
  <div :class="cn('flex h-96 w-[23rem] max-w-[calc(100vw-2rem)] flex-col', props.class)">
    <div ref="searchBox" :class="['flex items-end gap-2', gutter === 'md' ? 'p-3 pb-2' : 'p-2', flush && 'px-0']">
      <Input
        v-model="query"
        :label="t('ui.emojiPicker.search')"
        hide-label
        :placeholder="t('ui.emojiPicker.searchPlaceholder')"
        autocomplete="off"
        class="flex-1"
        @keydown.down.prevent="enterGrid"
      >
        <template #leading><Search /></template>
      </Input>
      <Popover :ui="{ content: 'p-1' }">
        <Button variant="ghost" square :aria-label="t('ui.emojiPicker.skinTone')" :title="t('ui.emojiPicker.skinTone')">
          <Emoji :emoji="tones[emojiSkin] ?? '✋'" decorative class="size-5" />
        </Button>
        <template #content="{ close }">
          <div class="flex gap-0.5" role="group" :aria-label="t('ui.emojiPicker.skinTone')">
            <Button
              v-for="(tone, i) in tones"
              :key="tone"
              variant="ghost"
              square
              :aria-label="t(`ui.emojiPicker.skins.${i}`)"
              :aria-pressed="emojiSkin === i"
              :class="emojiSkin === i && 'bg-hover'"
              @click="setSkin(i, close)"
            >
              <Emoji :emoji="tone" decorative class="size-5" />
            </Button>
          </div>
        </template>
      </Popover>
    </div>

    <div :class="['flex min-h-0 flex-1', nav === 'bottom' && 'flex-col-reverse']">
      <!-- Categories down the side, or along the bottom on a phone. -->
      <nav
        v-if="!query.trim() || nav === 'bottom'"
        :class="
          nav === 'bottom'
            ? 'flex shrink-0 items-center gap-1 border-t border-ink/10 py-1.5'
            : ['flex shrink-0 flex-col gap-0.5 overflow-y-auto border-e border-ink/10', gutter === 'md' ? 'px-1.5 py-1' : 'p-1']
        "
        :aria-label="t('ui.emojiPicker.categoriesLabel')"
      >
        <!-- On a phone the categories scroll sideways; the delete key stays put. -->
        <div v-if="!query.trim()" :class="nav === 'bottom' ? 'flex min-w-0 flex-1 gap-1 overflow-x-auto [scrollbar-width:none]' : 'contents'">
        <Button
          v-for="s in sections"
          :key="s.id"
          variant="ghost"
          :size="nav === 'bottom' ? 'md' : 'sm'"
          square
          :aria-label="s.title"
          :title="s.title"
          :aria-current="current === s.id || undefined"
          :class="[current === s.id && 'bg-hover text-ink', nav === 'bottom' && 'shrink-0 rounded-full']"
          class="text-ink/65"
          @click="jump(s.id)"
        >
          <component :is="icons[s.id as EmojiCategory | 'recent']" />
        </Button>
        </div>
        <Button v-if="backspace" variant="ghost" square :aria-label="t('ui.emojiPicker.backspace')" class="ms-auto shrink-0 text-ink/65" @click="emit('backspace')">
          <Delete />
        </Button>
      </nav>

      <div ref="scroller" :class="['relative min-h-0 flex-1 overflow-y-auto', gutter === 'md' ? 'px-3 pb-3' : 'px-2 pb-2']" @scroll.passive="onScroll" @keydown="onKeydown">
        <div v-if="!all" class="flex h-full items-center justify-center"><Spinner :label="t('ui.emojiPicker.loading')" /></div>
        <p v-else-if="!flat.length" class="p-4 text-center text-sm text-ink/65">{{ t('ui.emojiPicker.noResults') }}</p>
        <section v-for="(s, i) in sections" :key="s.id" :data-section="s.id">
          <h3 class="sticky top-0 z-10 bg-surface-elevated py-1.5 text-xs font-bold text-ink/65 uppercase">{{ s.title }}</h3>
          <div v-if="!isDrawn(s, i)" :style="{ height: space(s) }" />
          <div v-else :class="['grid', nav === 'bottom' ? 'grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))]' : 'grid-cols-[repeat(auto-fill,minmax(2.25rem,1fr))]']">
            <button
              v-for="e in s.items"
              :key="`${s.id}-${e.emoji}`"
              type="button"
              data-emoji
              :tabindex="flat[focusAt]?.e === e && flat[focusAt]?.section === s.id ? 0 : -1"
              :aria-label="`:${e.names[0]}:`"
              class="flex aspect-square items-center justify-center rounded-md hover:bg-hover focus-visible:bg-hover focus-visible:outline-2 focus-visible:outline-focus"
              @click="pick(e)"
              @mouseenter="hovered = e"
              @focus="hovered = e"
            >
              <Emoji :emoji="shown(e)" decorative :class="nav === 'bottom' ? 'size-9' : 'size-7'" />
            </button>
          </div>
        </section>
      </div>
    </div>

    <!-- The hovered emoji's name, like Discord (not on phones: nothing hovers). -->
    <div v-if="nav === 'side'" class="flex h-11 shrink-0 items-center gap-2 border-t border-ink/10 px-3 text-sm" aria-hidden="true">
      <template v-if="hovered">
        <Emoji :emoji="shown(hovered)" decorative class="size-6" />
        <span class="truncate font-bold">:{{ hovered.names[0] }}:</span>
      </template>
    </div>
  </div>
</template>
