<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'
import { useI18n } from 'vue-i18n'
import { Monitor, Moon, Sun } from '@lucide/vue'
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
  class?: HTMLAttributes['class']
}

const props = defineProps<ThemeSwitcherProps>()
const { t } = useI18n()
const { theme, setTheme } = useTheme()

const options = computed(() => [
  { label: t('ui.themeSwitcher.light'), value: 'light', icon: Sun },
  { label: t('ui.themeSwitcher.dark'), value: 'dark', icon: Moon },
  { label: t('ui.themeSwitcher.system'), value: 'system', icon: Monitor }
])

const model = computed({
  get: () => theme.value,
  set: (value) => setTheme(value as Theme)
})
</script>

<template>
  <Select
    v-model="model"
    :label="label ?? t('ui.themeSwitcher.label')"
    :hide-label="hideLabel"
    :options="options"
    :disabled="disabled"
    :class="props.class"
  />
</template>
