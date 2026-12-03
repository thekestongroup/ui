<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'
import { useI18n } from 'vue-i18n'
import { Monitor, Moon, Sun } from '@lucide/vue'
import SegmentedControl from '../SegmentedControl/SegmentedControl.vue'
import Select from '../Select/Select.vue'
import { useTheme, type Theme } from '../../lib/theme'

/**
 * Chooses light, dark or matching the device, e.g. in the account menu
 * (Header's `account-menu` slot) or Settings. Applies at once and is
 * remembered in this browser. Call `initTheme()` in main.ts so the saved
 * choice is applied before the app shows.
 */
export interface ThemeSwitcherProps {
  /** Visible label. Default "Appearance". */
  label?: string
  /** Keep the label for screen readers only. */
  hideLabel?: boolean
  disabled?: boolean
  /**
   * select: a dropdown (Settings, the account menu). segmented: Light / Dark
   * / System side by side with icons, small. icons: the same with only the
   * sun, moon and monitor, each named in a tooltip: for the footer.
   */
  appearance?: 'select' | 'segmented' | 'icons'
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<ThemeSwitcherProps>(), { appearance: 'select' })
const { t } = useI18n()
const { theme, setTheme } = useTheme()

const options = computed(() => [
  { label: t('ui.themeSwitcher.light'), value: 'light', icon: Sun },
  { label: t('ui.themeSwitcher.dark'), value: 'dark', icon: Moon },
  {
    // "System" fits the row; the dropdown and the tooltip have room for
    // "Match device".
    label: props.appearance === 'segmented' ? t('ui.themeSwitcher.systemShort') : t('ui.themeSwitcher.system'),
    value: 'system',
    icon: Monitor
  }
])

const model = computed({
  get: () => theme.value,
  set: (value) => setTheme(value as Theme)
})
</script>

<template>
  <SegmentedControl
    v-if="appearance !== 'select'"
    v-model="model"
    size="sm"
    :icon-only="appearance === 'icons'"
    :label="label ?? t('ui.themeSwitcher.label')"
    :hide-label="hideLabel"
    :options="options"
    :disabled="disabled"
    :class="props.class"
  />
  <Select
    v-else
    v-model="model"
    :label="label ?? t('ui.themeSwitcher.label')"
    :hide-label="hideLabel"
    :options="options"
    :disabled="disabled"
    :class="props.class"
  />
</template>
