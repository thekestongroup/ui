<script setup lang="ts">
import { computed, getCurrentInstance, type HTMLAttributes } from 'vue'
import { I18nT } from 'vue-i18n'
import { cn } from '../../lib/cn'
import Progress from '../Progress/Progress.vue'

/**
 * Where someone is in a set of steps: a segment for each step, filled up to
 * the current one, and "Step 2 of 3 – Licences" under it, as in Slideover's
 * multi-step form. Put it at the top of a multi-step form on a page, or in a
 * Slideover you drive yourself. The words are announced when the step
 * changes.
 *
 * With `v-model:step`, finished segments are buttons ("Back to step 1: User
 * info") that go back to that step; steps ahead can't be picked, so each
 * step's checks still run in order. With just `:step`, it only shows where
 * you are.
 */
export interface StepsProps {
  /** The name of each step, in order, e.g. `['User info', 'Licences']`. */
  steps: string[]
  /** The current step, counting from 0. */
  step: number
  /** What the steps are for, e.g. "Add a user". The progress bar's accessible name; not shown. */
  label: string
  /** Stops going back, e.g. while a step saves. */
  disabled?: boolean
  class?: HTMLAttributes['class']
}

const props = defineProps<StepsProps>()
const emit = defineEmits<{ 'update:step': [step: number] }>()

// Going back is offered only when someone is listening (v-model:step).
const instance = getCurrentInstance()
const canGoBack = computed(() => !!instance?.vnode.props?.['onUpdate:step'])
</script>

<template>
  <div :class="cn('flex flex-col gap-2', props.class)">
    <Progress
      :label="label"
      segments
      :value="step + 1"
      :max="steps.length"
      :segment-labels="canGoBack ? steps : undefined"
      :disabled="disabled"
      @select="emit('update:step', $event)"
    />
    <p class="text-sm text-ink/65" aria-live="polite">
      <I18nT keypath="ui.steps.stepOfDash" scope="global" tag="span">
        <template #current>{{ step + 1 }}</template>
        <template #total>{{ steps.length }}</template>
        <template #name><span class="text-ink">{{ steps[step] }}</span></template>
      </I18nT>
    </p>
  </div>
</template>
