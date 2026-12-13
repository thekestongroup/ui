<script lang="ts">
import adminTile from './icons/admin-tile.svg'
import designTile from './icons/design-tile.svg'
import idTile from './icons/id-tile.svg'
import kestonTile from './icons/keston-tile.svg'
import utilitiesTile from './icons/utilities-tile.svg'

/** An app's icon as an image, with an optional version for dark mode. */
export type AppLauncherImage = { light: string; dark?: string }

// The Keston apps' icons: a rounded square in the app's colour with its mark
// in white, like a phone's app icons, so they're clear on light and dark.
// Apps without a mark of their own have The Keston Group's.
const builtInIcons: Record<string, AppLauncherImage> = {
  id: { light: idTile },
  admin: { light: adminTile },
  work: { light: kestonTile },
  utilities: { light: utilitiesTile },
  design: { light: designTile }
}
</script>

<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { AppWindow, Check, LayoutGrid } from '@lucide/vue'
import { computed, type Component, type HTMLAttributes } from 'vue'
import { cn } from '../../lib/cn'
import { useStandalone } from '../../lib/pwa'
import Button from '../Button/Button.vue'
import Popover from '../Popover/Popover.vue'
import { kestonApps } from './apps'

export interface AppLauncherApp {
  /** Matches `current` to mark the app you are in. */
  id: string
  label: string
  href: string
  /**
   * The app's icon: the name of a Keston app's (id, admin, work, utilities,
   * design), an image (`{ light, dark }`), or an icon component.
   */
  icon?: Component | string | AppLauncherImage
  /** Signs in with Keston ID, so it's given the `loginHint`. Default true. */
  signsIn?: boolean
}

/**
 * The grid button in the header that opens a list of the Keston Group's apps, so people can move between
 * them: each app's icon and name, in rows like a Select's options, with a tick by the one you're in. The same in every app: it lists `kestonApps` and marks the one you are in with `current`. In an app
 * built on AppShell, pass `launcher` to AppShell instead of using this directly.
 *
 * Apps open in the same tab, as moving between Keston apps is moving on, not a side trip (the footer's
 * links are the opposite: they open in a new tab).
 */
export interface AppLauncherProps {
  /** The apps to list. Default: `kestonApps`. */
  apps?: AppLauncherApp[]
  /** The `id` of the app you are in, shown as the current page. */
  current?: string
  /** Which edge of the button the panel lines up with: `start` when the button is at the left of the header (AppShell), `end` when at the right. Default `end`. */
  align?: 'start' | 'end'
  /** Name of the button for screen readers. Default "Keston apps". */
  label?: string
  /**
   * The signed-in person's email. Added to the other apps' links as
   * `?login_hint=`, so they sign in as the same account without asking
   * which. AppShell passes its `user`'s email.
   */
  loginHint?: string
  /** Hide the launcher when running inside an installed PWA standalone window. Default true. */
  hideInPwa?: boolean
  class?: HTMLAttributes['class']
}

const { t } = useI18n()
const props = withDefaults(defineProps<AppLauncherProps>(), { apps: () => kestonApps, align: 'end', hideInPwa: true })
const standalone = useStandalone()
const hidden = computed(() => props.hideInPwa && standalone.value)

// The other apps that sign in get ?login_hint=email; the current one, and
// sites that don't sign in (the design system), don't.
function hrefOf(app: AppLauncherApp): string {
  if (!props.loginHint || app.id === props.current || app.signsIn === false) return app.href
  try {
    const url = new URL(app.href)
    url.searchParams.set('login_hint', props.loginHint)
    return url.toString()
  } catch {
    return app.href
  }
}

function isImage(icon: AppLauncherApp['icon']): icon is AppLauncherImage {
  return typeof icon === 'object' && icon !== null && 'light' in icon
}

function imageOf(app: AppLauncherApp): AppLauncherImage | undefined {
  if (typeof app.icon === 'string') return builtInIcons[app.icon]
  return isImage(app.icon) ? app.icon : undefined
}

function componentOf(app: AppLauncherApp): Component {
  return typeof app.icon === 'object' && !isImage(app.icon) ? (app.icon as Component) : AppWindow
}
</script>

<template>
  <Popover v-if="!hidden" :content="{ align }" :ui="{ content: 'w-64 overflow-hidden py-1' }">
    <Button variant="ghost" square :aria-label="label ?? t('ui.appLauncher.label')" :class="props.class">
      <LayoutGrid />
    </Button>
    <template #content="{ close }">
      <nav :aria-label="label ?? t('ui.appLauncher.label')">
        <!-- Like a Select's options: 32px rows the full width of the panel,
             square, tinted on hover and focus; the app's icon, its name, and
             a tick by the app you're in. -->
        <ul>
          <li v-for="app in apps" :key="app.id">
            <a
              :href="hrefOf(app)"
              :aria-current="app.id === current ? 'page' : undefined"
              :class="cn(
                'flex min-h-8 items-center gap-2 px-3 py-1.5 text-sm text-ink no-underline outline-none transition-colors hover:bg-selected focus-visible:bg-selected',
                app.id === current && 'font-bold'
              )"
              @click="close()"
            >
              <template v-if="imageOf(app)">
                <img :src="imageOf(app)!.light" alt="" :class="cn('size-5 shrink-0', imageOf(app)!.dark && 'dark:hidden')" />
                <img v-if="imageOf(app)!.dark" :src="imageOf(app)!.dark" alt="" class="hidden size-5 shrink-0 dark:block" />
              </template>
              <component :is="componentOf(app)" v-else class="size-5 shrink-0" aria-hidden="true" />
              <span class="min-w-0 flex-1 truncate">{{ app.label }}</span>
              <span class="flex w-4 shrink-0 items-center justify-center">
                <Check v-if="app.id === current" class="size-4" aria-hidden="true" />
              </span>
            </a>
          </li>
        </ul>
      </nav>
    </template>
  </Popover>
</template>
