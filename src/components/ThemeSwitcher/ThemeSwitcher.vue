<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'
import { useI18n } from 'vue-i18n'
import { Monitor, Moon, Sun } from '@lucide/vue'
import { cn } from '../../lib/cn'
import SegmentedControl from '../SegmentedControl/SegmentedControl.vue'
import Select from '../Select/Select.vue'
import ColorThemePicker from './ColorThemePicker.vue'
import { useTheme, type Theme } from '../../lib/theme'

/**
 * Chooses light, dark or matching the device, and optionally one of Keston UI's
 * shared colour themes. Applies at once and is remembered across Keston apps.
 * Call `initTheme()` in main.ts so the saved choice is applied before mounting.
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
  /** Also show the shared colour theme picker below the mode control. */
  showPalettes?: boolean
  /** How to lay out colour themes when `showPalettes` is enabled. */
  paletteLayout?: 'cards' | 'swatches'
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<ThemeSwitcherProps>(), {
  appearance: 'select',
  showPalettes: false,
  paletteLayout: 'cards'
})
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
  <div v-if="showPalettes" :class="cn('flex flex-col gap-3', props.class)">
    <SegmentedControl
      v-if="appearance !== 'select'"
      v-model="model"
      size="sm"
      :icon-only="appearance === 'icons'"
      :label="label ?? t('ui.themeSwitcher.label')"
      :hide-label="hideLabel"
      :options="options"
      :disabled="disabled"
    />
    <Select
      v-else
      v-model="model"
      :label="label ?? t('ui.themeSwitcher.label')"
      :hide-label="hideLabel"
      :options="options"
      :disabled="disabled"
    />
    <ColorThemePicker :layout="paletteLayout" :disabled="disabled" />
  </div>
  <SegmentedControl
    v-else-if="appearance !== 'select'"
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
