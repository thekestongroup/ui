<script setup lang="ts">
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { Monitor, Moon, Sun } from '@lucide/vue'
import { useTheme, type Theme } from '../../lib/theme'
import SegmentedControl from '../SegmentedControl/SegmentedControl.vue'
import Slideover from '../Slideover/Slideover.vue'
import ColorThemePicker from './ColorThemePicker.vue'

/**
 * Slide-over panel for configuring light/dark mode and Keston UI's shared
 * colour theme. Opened from the "+ More" control in ThemeSwitcher or Header.
 */
export interface AppearanceSlideoverProps {
  /** Heading inside the slideover. Defaults to "Appearance". */
  title?: string
  /** Subtitle inside the slideover. */
  description?: string
}

defineProps<AppearanceSlideoverProps>()

const open = defineModel<boolean>('open', { default: false })

const { t } = useI18n()
const { theme, setTheme } = useTheme()

const modeOptions = computed(() => [
  { label: t('ui.themeSwitcher.light'), value: 'light', icon: Sun },
  { label: t('ui.themeSwitcher.dark'), value: 'dark', icon: Moon },
  { label: t('ui.themeSwitcher.systemShort'), value: 'system', icon: Monitor }
])

const mode = computed({
  get: () => theme.value,
  set: (value) => value && setTheme(value as Theme)
})
</script>

<template>
  <Slideover
    v-model:open="open"
    :title="title ?? t('ui.themeSwitcher.label')"
    :description="description ?? t('ui.themeSwitcher.slideoverDescription')"
  >
    <template #body>
      <div class="flex flex-col gap-5">
        <SegmentedControl
          v-model="mode"
          size="sm"
          block
          :label="t('ui.themeSwitcher.mode')"
          :options="modeOptions"
        />
        <ColorThemePicker layout="cards" />
      </div>
    </template>
  </Slideover>
</template>
