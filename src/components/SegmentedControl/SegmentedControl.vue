<script setup lang="ts">
import { computed, useId, type Component, type HTMLAttributes } from 'vue'
import { RadioGroupItem, RadioGroupRoot } from 'reka-ui'
import { cn } from '../../lib/cn'
import Tooltip from '../Tooltip/Tooltip.vue'

/**
 * One choice from two to four short options, shown as a row of tab-like
 * buttons, e.g. Light / Dark / System. It's a radio group: arrow keys move
 * the choice, and it applies at once. Smaller than a Select and shows every
 * option, so it suits settings that sit in a toolbar or footer.
 *
 * For a choice that changes what's on the page below (sections), use Tabs.
 * For longer options or ones with descriptions, use RadioGroup.
 */
export type SegmentedValue = string | number

export interface SegmentedOption {
  label: string
  value: SegmentedValue
  /** An icon before the label (decorative). */
  icon?: Component
  disabled?: boolean
}

export interface SegmentedControlProps {
  /** What's being chosen, e.g. "Appearance". The group's accessible name. */
  label: string
  /** Keep the label for screen readers only. */
  hideLabel?: boolean
  options: SegmentedOption[]
  /**
   * Icons only: each option's label becomes its accessible name and shows
   * in a Tooltip on hover or keyboard focus. Every option needs an icon.
   */
  iconOnly?: boolean
  size?: 'sm' | 'md'
  /** Fill the width, the options sharing it equally (e.g. tabs along the top of a phone panel). */
  block?: boolean
  disabled?: boolean
  /** Name for native form submission. */
  name?: string
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<SegmentedControlProps>(), { size: 'md' })

/** The chosen option's value. */
const model = defineModel<SegmentedValue | undefined>()

const labelId = `${useId()}-label`

const sizes = {
  sm: { item: 'h-7 px-2.5 text-xs gap-1.5 [&_svg]:size-3.5', icon: 'size-7' },
  md: { item: 'h-8 px-3 text-sm gap-2 [&_svg]:size-4', icon: 'size-8' }
}
const itemSize = computed(() => (props.iconOnly ? `${sizes[props.size].icon} justify-center [&_svg]:size-4` : sizes[props.size].item))
</script>

<template>
  <div :class="cn('inline-flex flex-col gap-1.5', block && 'flex w-full', props.class)">
    <span :id="labelId" :class="hideLabel ? 'sr-only' : 'text-sm font-bold text-ink'">{{ label }}</span>
    <RadioGroupRoot
      v-model="model"
      :aria-labelledby="labelId"
      :disabled="disabled"
      :name="name"
      orientation="horizontal"
      loop
      :class="['inline-flex max-w-full gap-0.5 rounded-lg bg-ink/5 p-0.5', block ? 'w-full' : 'w-max']"
    >
      <!-- The chosen one is raised like a basic button (control colours: a
           step above the track in light and dark). Keyed off aria-checked,
           not data-state, which the Tooltip's trigger sets to its own. -->
      <!-- Icons only: the name in a tooltip (on hover and keyboard focus),
           as well as for screen readers. type: the Tooltip's trigger clears
           the button's own, and then it would submit the form it's in. -->
      <Tooltip v-for="option in options" :key="option.value" :text="option.label" :disabled="!iconOnly" side="top">
        <RadioGroupItem
          type="button"
          :value="option.value"
          :disabled="option.disabled"
          :aria-label="iconOnly ? option.label : undefined"
          :class="
            cn(
              'inline-flex shrink-0 cursor-pointer items-center rounded-[calc(var(--radius-lg)-0.125rem)] font-bold whitespace-nowrap text-ink/65 outline-2 outline-offset-1 outline-transparent transition-colors duration-150 motion-reduce:transition-none',
              'not-disabled:hover:text-ink focus-visible:outline-focus',
              'aria-checked:bg-control aria-checked:text-ink aria-checked:shadow-xs',
              'disabled:cursor-not-allowed disabled:opacity-40',
              itemSize,
              block && 'min-w-0 flex-1 justify-center'
            )
          "
        >
          <component :is="option.icon" v-if="option.icon" aria-hidden="true" />
          <span v-if="!iconOnly">{{ option.label }}</span>
        </RadioGroupItem>
      </Tooltip>
    </RadioGroupRoot>
  </div>
</template>
