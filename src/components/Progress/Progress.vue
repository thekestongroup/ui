<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, type HTMLAttributes } from 'vue'
import { ProgressIndicator, ProgressRoot } from 'reka-ui'
import { cn } from '../../lib/cn'

/**
 * How far along something is, as a thin bar. Three forms:
 * - a line that fills up, e.g. an upload (`value` out of `max`);
 * - segments, one per step, e.g. a multi-step form (`segments`, with `value`
 *   steps filled out of `max`);
 * - indeterminate, when there's no telling how long it'll take (no `value`).
 * Built on Reka UI's Progress, so it's announced as a progress bar.
 *
 * Segments can take you back: give `segmentLabels` (one name per segment) and
 * the finished segments before the current one become buttons ("Back to step
 * 1: Name") that emit `select` with the segment's index, from 0. Steps ahead
 * can't be picked, so each step's checks still run in order.
 */
export interface ProgressProps {
  /** Done so far, out of `max`. Leave it out (or null) for indeterminate. */
  value?: number | null
  /** The total. With `segments`, the number of segments. */
  max?: number
  /** Split the bar into `max` segments and fill `value` of them. */
  segments?: boolean
  /** What's progressing, e.g. "Uploading report.pdf". Its accessible name; not shown. */
  label: string
  /** With `segments`: a name per segment. Finished segments become buttons that emit `select`. */
  segmentLabels?: string[]
  /** Stops the segment buttons working, e.g. while a step is saving. */
  disabled?: boolean
  class?: HTMLAttributes['class']
}

const { t } = useI18n()
const props = withDefaults(defineProps<ProgressProps>(), {
  value: null,
  max: 100
})

const emit = defineEmits<{
  /** A finished segment was pressed: its index, from 0. */
  select: [index: number]
}>()

const indeterminate = computed(() => props.value === null || props.value === undefined)
const clamped = computed(() => Math.min(Math.max(props.value ?? 0, 0), props.max))
const percent = computed(() => (clamped.value / props.max) * 100)

// What screen readers say for the value: "Step 2 of 4" for segments,
// "40%" for a line, nothing (just "busy") when indeterminate.
const valueText = () =>
  indeterminate.value
    ? undefined
    : props.segments
      ? t('ui.progress.stepOf', { current: clamped.value, total: props.max })
      : `${Math.round(percent.value)}%`

const track = 'h-1.5 overflow-hidden rounded-full bg-ink/10'
// Filling and segments colouring in ease over 300ms.
const fill = 'h-full rounded-full bg-primary transition-[translate,background-color] duration-300 ease-out motion-reduce:transition-none'

// Segment buttons sit over the bar, not inside it: a progress bar's contents
// are hidden from screen readers. Each is 24px tall (WCAG 2.5.8 target size)
// around a 6px segment; hover and press darken the segment, focus rings it.
const navigable = computed(() => props.segments && !indeterminate.value && !!props.segmentLabels?.length)
const segmentButton = [
  'flex h-6 flex-1 cursor-pointer items-center rounded-sm',
  'outline-2 outline-offset-0 outline-transparent focus-visible:outline-focus',
  'not-disabled:hover:[&>span]:bg-black/20 not-disabled:active:[&>span]:bg-black/35',
  'disabled:cursor-not-allowed'
]
const segmentShade = 'h-1.5 w-full rounded-full transition-colors'
</script>

<template>
  <div v-if="navigable" :class="cn('relative', props.class)">
    <ProgressRoot
      :model-value="clamped"
      :max="max"
      :get-value-label="() => label"
      :get-value-text="valueText"
      class="flex gap-1"
    >
      <div v-for="i in max" :key="i" :class="cn(track, 'flex-1')">
        <div :class="cn(fill, i <= clamped ? 'translate-x-0' : '-translate-x-full')" />
      </div>
    </ProgressRoot>
    <!-- Over the bar: a button for each finished segment, a spacer for the rest. -->
    <div class="absolute inset-x-0 top-1/2 flex -translate-y-1/2 gap-1">
      <template v-for="i in max" :key="i">
        <button
          v-if="i < clamped"
          type="button"
          data-progress-segment
          :class="segmentButton"
          :disabled="disabled"
          :aria-label="t('ui.progress.backTo', { current: i, name: segmentLabels![i - 1] })"
          @click="emit('select', i - 1)"
        >
          <span :class="segmentShade" />
        </button>
        <span v-else class="flex-1" />
      </template>
    </div>
  </div>
  <ProgressRoot
    v-else
    :model-value="indeterminate ? null : clamped"
    :max="max"
    :get-value-label="() => label"
    :get-value-text="valueText"
    :aria-busy="indeterminate || undefined"
    :class="cn(segments && !indeterminate ? 'flex gap-1' : track, props.class)"
  >
    <!-- Segments: one short track per step, filled up to the value. -->
    <template v-if="segments && !indeterminate">
      <div v-for="i in max" :key="i" :class="cn(track, 'flex-1')">
        <div :class="cn(fill, i <= clamped ? 'translate-x-0' : '-translate-x-full')" />
      </div>
    </template>

    <!-- Indeterminate: a short bar sweeping across (a gentle pulse with
         reduced motion). -->
    <ProgressIndicator
      v-else-if="indeterminate"
      class="h-full w-2/5 rounded-full bg-primary animate-progress-indeterminate motion-reduce:w-full motion-reduce:translate-x-0 motion-reduce:animate-pulse"
    />

    <!-- Line: slides in from the left to the value. -->
    <ProgressIndicator v-else :class="fill" :style="{ translate: `${percent - 100}% 0` }" />
  </ProgressRoot>
</template>
