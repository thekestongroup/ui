<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue'
import { useI18n } from 'vue-i18n'
import { Monitor, Moon, Plus, Sun } from '@lucide/vue'
import { cn } from '../../lib/cn'
import Button from '../Button/Button.vue'
import SegmentedControl from '../SegmentedControl/SegmentedControl.vue'
import Select from '../Select/Select.vue'
import AppearanceSlideover from './AppearanceSlideover.vue'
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
  /**
   * Show a "+ More" button next to the mode control that opens the Appearance
   * slideover (or emits `more`). Defaults to true when `appearance === 'icons'`
   * and `showPalettes` is false.
   */
  more?: boolean
  /**
   * Manage the built-in AppearanceSlideover automatically when "+ More" is
   * clicked. Set to false when a parent (such as Header) mounts its own
   * AppearanceSlideover outside a closing Popover.
   */
  moreSlideover?: boolean
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<ThemeSwitcherProps>(), {
  appearance: 'select',
  showPalettes: false,
  paletteLayout: 'cards',
  more: undefined,
  moreSlideover: true
})
const emit = defineEmits<{ more: [] }>()
const { t } = useI18n()
const { theme, setTheme } = useTheme()
const moreOpen = ref(false)

const showMore = computed(() => !props.showPalettes && (props.more ?? props.appearance === 'icons'))

const onMore = () => {
  if (props.moreSlideover) moreOpen.value = true
  emit('more')
}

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
  <div v-else-if="showMore" :class="cn('flex items-end gap-2', props.class)">
    <SegmentedControl
      v-model="model"
      size="sm"
      :icon-only="appearance === 'icons'"
      :label="label ?? t('ui.themeSwitcher.label')"
      :hide-label="hideLabel"
      :options="options"
      :disabled="disabled"
    />
    <Button size="sm" variant="basic" :disabled="disabled" @click="onMore">
      <template #leading>
        <Plus />
      </template>
      {{ t('ui.themeSwitcher.more') }}
    </Button>
    <AppearanceSlideover v-if="moreSlideover" v-model:open="moreOpen" />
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
