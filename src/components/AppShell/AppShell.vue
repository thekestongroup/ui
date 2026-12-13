<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, nextTick, onBeforeUnmount, onMounted, ref, useId, watch, type HTMLAttributes } from 'vue'
import { Menu } from '@lucide/vue'
import { TooltipProvider } from 'reka-ui'
import { cn } from '../../lib/cn'
import { useStandalone } from '../../lib/pwa'
import AppLauncher, { type AppLauncherProps } from '../AppLauncher/AppLauncher.vue'
import Button from '../Button/Button.vue'
import Footer, { type FooterProps } from '../Footer/Footer.vue'
import Header, { type HeaderProps, type HeaderUser, type HeaderUserAction } from '../Header/Header.vue'
import Sidebar, { type SidebarItem, type SidebarProps } from '../Sidebar/Sidebar.vue'
import Slideover from '../Slideover/Slideover.vue'

/**
 * The layout of a whole app page: the Header across the top, the app's
 * Sidebar down the left, and the page in the middle. Every app uses this, so
 * the header looks and behaves the same everywhere; only the sidebar's items
 * and the page change.
 *
 * - Wide screens (lg and up): the sidebar sits beside the page, and the
 *   header's menu button collapses it to icons and back (unless
 *   `collapsible` is false).
 * - Narrow screens: the sidebar is hidden and the menu button opens it in a
 *   Slideover from the left, whose title bar is the header's height. Choosing
 *   an item, or the screen becoming wide, closes it. Swiping right from the
 *   screen's left edge opens it too, and swiping left on it closes it.
 * - The page itself scrolls (not an inner box), so the header stays at the
 *   top (sticky), the sidebar stays put below it, and mobile browsers can
 *   hide their address bar while scrolling.
 *
 * The account menu (top right) is the Header's: pass `user` and listen for
 * account-settings, switch-account, log-out (and sign-in when signed out).
 *
 * The footer: pass `footer` (the Footer's props, e.g. `{ appName, version }`) to put the
 * Keston Group footer at the bottom of the page, under the content. It sits at the bottom of the
 * screen on short pages and after the content on long ones.
 *
 * Slots: default (the page), header-leading, header-middle, header-trailing,
 * account, account-menu and organisation (passed to Header), sidebar-header and sidebar-footer (passed to Sidebar;
 * sidebar-header is only shown on wide screens, as the Slideover has its own
 * title).
 */
export interface AppShellProps {
  /** Name of the app, shown in the header and as the mobile menu's title. */
  title?: string
  /** Make the header's title a link, e.g. to the app's dashboard (`to` for `linkComponent`, or an href). */
  titleTo?: unknown
  /** The signed-in user, for the account menu. Without it, Sign in is shown. */
  user?: HeaderUser
  /** Which actions the account menu offers. Default all three. */
  userActions?: HeaderUserAction[]
  /** Show Sign in when there is no user. */
  signIn?: boolean
  /** Sidebar items in a single section. */
  items?: SidebarItem[]
  /** Sidebar items in labelled sections. */
  sections?: SidebarProps['sections']
  /** Wide screens: show the header's menu button, which collapses the sidebar to icons. */
  collapsible?: boolean
  /** Show the Keston Group footer under the page. The Footer's props: `{ appName, version, … }`. Without it there is no footer. */
  footer?: FooterProps
  /** Show the app launcher (a grid button for moving between Keston apps) at the left of the header, before the menu button. `true` for the defaults, or the AppLauncher's props: `{ current: 'admin' }`. */
  launcher?: boolean | AppLauncherProps
  /** Component used for sidebar items with `to`, and the title link, e.g. RouterLink. */
  linkComponent?: SidebarProps['linkComponent']
  /** Other Header props, e.g. `{ ui: { title: '…' } }`. */
  header?: Omit<HeaderProps, 'title' | 'titleTo' | 'linkComponent' | 'menu' | 'menuOpen' | 'sticky' | 'user' | 'userActions' | 'signIn'>
  /** Other Sidebar props, e.g. `{ label: 'Admissions' }`. */
  sidebar?: Omit<SidebarProps, 'items' | 'sections' | 'collapsible' | 'linkComponent'>
  class?: HTMLAttributes['class']
  /** Extra classes for the parts. */
  ui?: {
    main?: HTMLAttributes['class']
  }
}

const { t } = useI18n()
const props = withDefaults(defineProps<AppShellProps>(), {
  items: () => [],
  sections: () => [],
  userActions: undefined,
  signIn: true,
  collapsible: true
})

const emit = defineEmits<{
  'account-settings': []
  'switch-account': []
  'log-out': []
  'sign-in': []
}>()

defineSlots<{
  default?(): unknown
  'header-leading'?(): unknown
  'header-middle'?(): unknown
  'header-trailing'?(): unknown
  account?(): unknown
  'account-menu'?(props: { close: () => void }): unknown
  organisation?(props: { close: () => void }): unknown
  'sidebar-header'?(props: { collapsed: boolean }): unknown
  'sidebar-footer'?(props: { collapsed: boolean; mobile: boolean }): unknown
}>()

/** Sidebar collapsed to icons (wide screens). Use v-model:collapsed to keep it, e.g. in localStorage. */
const collapsed = defineModel<boolean>('collapsed', { default: false })
// A red dot on the menu button (phones) and the collapse button (when
// collapsed): a sidebar item has a red badge, e.g. unread messages, that
// can't be seen.
const attention = computed(() => props.sections.some((s) => s.items.some((i) => i.badgeColor === 'red' && i.badge !== undefined && i.badge !== '' && i.badge !== 0)))

/** Mobile menu open. Optional: use v-model:menu-open to control it. */
const menuOpen = defineModel<boolean>('menuOpen', { default: false })

// Close the mobile menu once the inline sidebar is showing instead.
// Matches Tailwind's lg breakpoint, used in the template.
let wide: MediaQueryList | undefined
const onWide = () => {
  if (wide?.matches) menuOpen.value = false
}
onMounted(() => {
  wide = window.matchMedia('(min-width: 64rem)')
  wide.addEventListener('change', onWide)
})
onBeforeUnmount(() => wide?.removeEventListener('change', onWide))

// Phones: swiping right from the screen's left edge opens the menu, like a
// phone app's side menu (swiping it back closes it: the Slideover's own). (In a phone's
// browser, rather than a home screen app, that edge is the browser's own
// back gesture, which comes first.)
const EDGE = 24
let swipe: { x: number; y: number; decided?: boolean } | undefined
function swipeStart(e: TouchEvent) {
  const t = e.touches[0]
  swipe = undefined
  if (!t || e.touches.length > 1 || wide?.matches) return
  if (!menuOpen.value && t.clientX <= EDGE) swipe = { x: t.clientX, y: t.clientY }
}
function swipeMove(e: TouchEvent) {
  const t = e.touches[0]
  if (!swipe || !t) return
  const x = t.clientX - swipe.x
  const y = t.clientY - swipe.y
  if (!swipe.decided) {
    if (Math.abs(x) < 10 && Math.abs(y) < 10) return
    // Sideways, the right way: ours. Anything else: the page's.
    if (Math.abs(x) < Math.abs(y) * 1.5 || x < 0) return void (swipe = undefined)
    swipe.decided = true
  }
  if (e.cancelable) e.preventDefault()
  if (Math.abs(x) > 40) {
    menuOpen.value = true
    swipe = undefined
  }
}
const swipeEnd = () => (swipe = undefined)
onMounted(() => {
  window.addEventListener('touchstart', swipeStart, { passive: true })
  window.addEventListener('touchmove', swipeMove, { passive: false })
  window.addEventListener('touchend', swipeEnd)
  window.addEventListener('touchcancel', swipeEnd)
})
onBeforeUnmount(() => {
  window.removeEventListener('touchstart', swipeStart)
  window.removeEventListener('touchmove', swipeMove)
  window.removeEventListener('touchend', swipeEnd)
  window.removeEventListener('touchcancel', swipeEnd)
})

// "Skip to content" target. Unique, in case two shells are on one page (e.g. Storybook docs).
const uid = useId()
const mainId = `${uid}-main`
const sidebarId = `${uid}-sidebar`

// The header's logo or lockup, shown in the mobile menu's title bar too.
const image = (i: HeaderProps['logo']) => (typeof i === 'string' ? { light: i, dark: undefined } : i)
const brandLogo = computed(() => image(props.header?.logo))
const brandLockup = computed(() => image(props.header?.lockup))

const standalone = useStandalone()
const showLauncher = computed(() => {
  if (!props.launcher) return false
  const hideInPwa = props.launcher === true || props.launcher.hideInPwa !== false
  return !(standalone.value && hideInPwa)
})

const mainRef = ref<HTMLElement>()
let mainAnim: Animation | undefined

watch(
  collapsed,
  () => {
    if (typeof window === 'undefined' || !wide?.matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const child = mainRef.value?.firstElementChild as HTMLElement | null
    if (!child) return
    const before = child.getBoundingClientRect()
    void nextTick(() => {
      const after = child.getBoundingClientRect()
      if (Math.abs(before.width - after.width) < 2 && Math.abs(before.left - after.left) > 1 && typeof child.animate === 'function') {
        mainAnim?.cancel()
        mainAnim = child.animate(
          [{ transform: `translate3d(${before.left - after.left}px, 0, 0)` }, { transform: 'translate3d(0, 0, 0)' }],
          { duration: 250, easing: 'cubic-bezier(0.2, 0, 0, 1)' }
        )
      }
    })
  },
  { flush: 'pre' }
)

onBeforeUnmount(() => mainAnim?.cancel())
</script>

<template>
  <!-- One provider for every Tooltip in the app, so moving from one to the
       next shows it without waiting again. -->
  <TooltipProvider :delay-duration="400" :skip-delay-duration="300">
  <div :class="cn('flex min-h-dvh flex-col bg-background text-ink', props.class)">
    <!-- First thing keyboard users reach: jumps past the header and sidebar. -->
    <a
      :href="`#${mainId}`"
      class="sr-only z-50 rounded bg-surface px-4 py-2 text-sm focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:outline-2 focus:outline-focus"
    >
      Skip to content
    </a>

    <Header
      v-bind="header"
      :title="title"
      :title-to="titleTo"
      :link-component="linkComponent"
      menu
      sticky
      :menu-open="menuOpen"
      :menu-badge="attention"
      :user="user"
      :user-actions="userActions"
      :sign-in="signIn"
      :ui="{ ...header?.ui, menu: cn('lg:hidden', showLauncher && 'ml-0', header?.ui?.menu) }"
      @menu="menuOpen = true"
      @account-settings="emit('account-settings')"
      @switch-account="emit('switch-account')"
      @log-out="emit('log-out')"
      @sign-in="emit('sign-in')"
    >
      <!-- First in the header, to the left of the menu / collapse button. -->
      <template v-if="showLauncher" #start>
        <!-- The other apps sign in as the same account (login_hint). -->
        <AppLauncher align="start" :login-hint="user?.email" v-bind="launcher === true ? {} : launcher" class="-ml-2.5" />
      </template>
      <template #leading>
        <!-- Wide screens: in place of the menu button (same look and spot),
             collapses the sidebar beside the page to icons and back. -->
        <Button
          v-if="collapsible"
          variant="ghost"
          square
          :aria-label="collapsed ? (attention ? t('ui.appShell.expandSidebarNew') : t('ui.appShell.expandSidebar')) : t('ui.appShell.collapseSidebar')"
          :aria-expanded="!collapsed"
          :aria-controls="sidebarId"
          :class="cn('relative max-lg:hidden', showLauncher ? 'ml-0' : '-ml-2.5')"
          @click="collapsed = !collapsed"
        >
          <Menu />
          <span v-if="attention && collapsed" class="absolute top-1.5 right-1.5 size-2.5 rounded-full bg-red ring-2 ring-surface" aria-hidden="true" />
        </Button>
        <slot name="header-leading" />
      </template>
      <slot name="header-middle" />
      <template v-if="$slots['header-trailing']" #trailing><slot name="header-trailing" /></template>
      <template v-if="$slots.account" #account><slot name="account" /></template>
      <template v-if="$slots['account-menu']" #account-menu="slotProps"><slot name="account-menu" v-bind="slotProps" /></template>
      <template v-if="$slots.organisation" #organisation="slotProps"><slot name="organisation" v-bind="slotProps" /></template>
    </Header>

    <div class="flex flex-1">
      <!-- Wide screens: beside the page, held below the header while the page scrolls. -->
      <div class="sticky top-12 hidden h-[calc(100dvh-var(--spacing)*12)] shrink-0 self-start lg:flex">
        <Sidebar
          v-bind="sidebar"
          :id="sidebarId"
          v-model:collapsed="collapsed"
          :items="items"
          :sections="sections"
          :link-component="linkComponent"
        >
          <template v-if="$slots['sidebar-header']" #header="slotProps"><slot name="sidebar-header" v-bind="slotProps" /></template>
          <template v-if="$slots['sidebar-footer']" #footer="slotProps">
            <slot name="sidebar-footer" v-bind="slotProps" :mobile="false" />
          </template>
        </Sidebar>
      </div>

      <!-- Narrow screens: in a Slideover opened by the header's menu button. -->
      <Slideover
        v-model:open="menuOpen"
        side="left"
        :title="title || t('ui.appShell.menu')"
        :ui="{
          // The app's frame, like the header and the wide screen's sidebar:
          // their colour, not a popup's lighter one.
          content: 'max-w-72 bg-surface-base [--color-surface:var(--color-surface-base)]',
          // The header is a column (it also holds a Progress for steps), so
          // justify-center centres the title row vertically in the 48px bar,
          // and the row keeps the full width: title left, × right. 20px in,
          // so the title lines up with the menu items' icons below it.
          header: 'h-12 justify-center px-5 py-0',
          title: 'text-base font-bold',
          body: 'flex p-0'
        }"
      >
        <!-- The app's brand, as in the header: its logo and name, or its lockup. -->
        <template v-if="brandLogo || brandLockup" #title>
          <span class="flex min-w-0 items-center gap-2">
            <template v-if="brandLockup">
              <img :src="brandLockup.light" :alt="title ?? ''" :class="cn('h-6 w-auto max-w-full', brandLockup.dark && 'dark:hidden')" />
              <img v-if="brandLockup.dark" :src="brandLockup.dark" :alt="title ?? ''" class="hidden h-6 w-auto max-w-full dark:block" />
            </template>
            <template v-else-if="brandLogo">
              <img :src="brandLogo.light" alt="" :class="cn('size-5 shrink-0', brandLogo.dark && 'dark:hidden')" />
              <img v-if="brandLogo.dark" :src="brandLogo.dark" alt="" class="hidden size-5 shrink-0 dark:block" />
              <span class="truncate">{{ title || t('ui.appShell.menu') }}</span>
            </template>
          </span>
        </template>
        <template #body>
          <Sidebar
            v-bind="sidebar"
            :items="items"
            :sections="sections"
            :link-component="linkComponent"
            class="h-auto min-h-full w-full border-r-0"
            @select="menuOpen = false"
          >
            <template v-if="$slots['sidebar-footer']" #footer="slotProps">
              <slot name="sidebar-footer" v-bind="slotProps" :mobile="true" />
            </template>
          </Sidebar>
        </template>
      </Slideover>

      <!-- The page, and under it the footer: the page grows, so the footer is at the bottom of a short page. -->
      <div class="flex min-w-0 flex-1 flex-col">
        <main ref="mainRef" :id="mainId" tabindex="-1" :class="cn('min-w-0 flex-1 outline-none', ui?.main)">
          <slot />
        </main>
        <Footer v-if="footer" v-bind="{ linkComponent, ...footer }" />
      </div>
    </div>
  </div>
  </TooltipProvider>
</template>
