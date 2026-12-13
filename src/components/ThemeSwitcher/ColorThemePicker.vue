<script setup lang="ts">
import { computed, useId, type HTMLAttributes } from 'vue'
import { useI18n } from 'vue-i18n'
import { Check } from '@lucide/vue'
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'
import { cn } from '../../lib/cn'
import { colorThemeSwatches, useTheme, type ColorTheme } from '../../lib/theme'
import Tooltip from '../Tooltip/Tooltip.vue'

/**
 * Picks one of Keston UI's shared colour themes (Default, Midnight, Ocean,
 * Forest, Sunset, Rose, Pink, Purple, Monochrome). Works in both card-preview
 * and compact swatch-row layouts.
 */
export interface ColorThemePickerProps {
  /** Accessible group label. Defaults to "Theme". */
  label?: string
  /** Keep the label for screen readers only. */
  hideLabel?: boolean
  /** cards: preview cards with name; swatches: compact circle row with tooltips. */
  layout?: 'cards' | 'swatches'
  disabled?: boolean
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<ColorThemePickerProps>(), {
  layout: 'cards'
})

const { t } = useI18n()
const { colorTheme, setColorTheme } = useTheme()
const labelId = `${useId()}-palette-label`

const model = computed({
  get: () => colorTheme.value,
  set: (value) => value && setColorTheme(value as ColorTheme)
})

const nameOf = (id: ColorTheme) => t(`ui.themeSwitcher.palettes.${id}`)
</script>

<template>
  <div :class="cn('flex flex-col gap-1.5', props.class)">
    <span :id="labelId" :class="hideLabel ? 'sr-only' : 'text-sm font-bold text-ink'">
      {{ label ?? t('ui.themeSwitcher.palette') }}
    </span>

    <RadioGroupRoot
      v-if="layout === 'swatches'"
      v-model="model"
      :aria-labelledby="labelId"
      :disabled="disabled"
      orientation="horizontal"
      loop
      class="flex flex-wrap items-center gap-2"
    >
      <Tooltip v-for="swatch in colorThemeSwatches" :key="swatch.id" :text="nameOf(swatch.id)" side="top">
        <RadioGroupItem
          :value="swatch.id"
          :aria-label="nameOf(swatch.id)"
          class="inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-full border-2 shadow-xs ring-1 ring-ink/15 outline-2 outline-offset-2 outline-transparent transition not-disabled:hover:scale-105 focus-visible:outline-focus aria-checked:ring-2 aria-checked:ring-accent-fg aria-checked:ring-offset-2 aria-checked:ring-offset-surface-elevated disabled:cursor-not-allowed disabled:opacity-40"
          :style="{
            backgroundColor: swatch.accent,
            borderColor: swatch.bg,
            color: swatch.accentContrast
          }"
        >
          <Check v-if="colorTheme === swatch.id" class="size-3.5" :stroke-width="2.5" aria-hidden="true" />
        </RadioGroupItem>
      </Tooltip>
    </RadioGroupRoot>

    <RadioGroupRoot
      v-else
      v-model="model"
      :aria-labelledby="labelId"
      :disabled="disabled"
      orientation="horizontal"
      loop
      class="grid grid-cols-2 gap-2 sm:grid-cols-3"
    >
      <RadioGroupItem
        v-for="swatch in colorThemeSwatches"
        :key="swatch.id"
        :value="swatch.id"
        class="flex cursor-pointer flex-col gap-1.5 rounded-lg border border-ink/15 bg-surface p-2 text-left outline-2 outline-offset-1 outline-transparent transition not-disabled:hover:border-ink/35 focus-visible:outline-focus aria-checked:border-accent aria-checked:ring-1 aria-checked:ring-accent disabled:cursor-not-allowed disabled:opacity-40"
      >
        <div
          class="flex h-9 w-full items-center gap-1.5 rounded border border-ink/10 p-1.5"
          :style="{ backgroundColor: swatch.bg }"
          aria-hidden="true"
        >
          <div class="h-full flex-1 rounded-sm border border-ink/10" :style="{ backgroundColor: swatch.surface }" />
          <div
            class="flex size-5 shrink-0 items-center justify-center rounded-full"
            :style="{ backgroundColor: swatch.accent, color: swatch.accentContrast }"
          >
            <Check v-if="colorTheme === swatch.id" class="size-3" :stroke-width="2.5" />
          </div>
        </div>
        <span class="truncate text-xs font-medium text-ink">{{ nameOf(swatch.id) }}</span>
      </RadioGroupItem>
    </RadioGroupRoot>
  </div>
</template>
