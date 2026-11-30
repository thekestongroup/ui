<script setup lang="ts">
import type { Component, HTMLAttributes } from 'vue'
import { useI18n } from 'vue-i18n'
import { RotateCw, TriangleAlert } from '@lucide/vue'
import { cn } from '../../lib/cn'
import Button from '../Button/Button.vue'
import Card from '../Card/Card.vue'
import EmptyState from '../EmptyState/EmptyState.vue'
import Spinner from '../Spinner/Spinner.vue'

/**
 * The three states every page or panel that loads data has, the same way
 * everywhere:
 * - error: "Couldn't load …" with the reason and Try again (emits `retry`);
 * - loading: a spinner, centred;
 * - empty: an EmptyState with what goes here and what to do;
 * - otherwise the content (default slot).
 *
 * In that order, so an error wins over stale content. With `card`, the
 * error and empty states sit in a Card, as on a page of Cards.
 *
 * Slots: default (the content), empty (instead of the EmptyState), empty-actions
 * (under the empty state, e.g. "Add a student").
 */
export interface AsyncStateProps {
  loading?: boolean
  /** Why it couldn't load. Shows the error state. */
  error?: string | null
  /** Loaded, with nothing in it. Shows the empty state. */
  empty?: boolean
  /** The error's title. Default "Couldn't load this". */
  errorTitle?: string
  /** Show Try again under the error (emits `retry`). */
  retryable?: boolean
  /** The empty state's title, e.g. "No applications yet". */
  emptyTitle?: string
  emptyDescription?: string
  emptyIcon?: Component
  /** What the spinner says to screen readers. Default "Loading". */
  loadingLabel?: string
  /** Put the error and empty states in a Card. */
  card?: boolean
  class?: HTMLAttributes['class']
}

const { t } = useI18n()
const props = defineProps<AsyncStateProps>()
const emit = defineEmits<{ retry: [] }>()

defineSlots<{
  default?(): unknown
  empty?(): unknown
  'empty-actions'?(): unknown
}>()
</script>

<template>
  <component :is="card ? Card : 'div'" v-if="error" :class="props.class">
    <EmptyState :icon="TriangleAlert" :title="errorTitle ?? t('ui.asyncState.error')" :description="error" role="alert">
      <template v-if="retryable" #actions>
        <Button size="sm" @click="emit('retry')">
          <template #leading><RotateCw /></template>{{ t('ui.asyncState.retry') }}
        </Button>
      </template>
    </EmptyState>
  </component>
  <div v-else-if="loading" :class="cn('flex justify-center py-12', props.class)">
    <Spinner :label="loadingLabel" />
  </div>
  <component :is="card ? Card : 'div'" v-else-if="empty" :class="props.class">
    <slot name="empty">
      <EmptyState :icon="emptyIcon" :title="emptyTitle" :description="emptyDescription">
        <template v-if="$slots['empty-actions']" #actions><slot name="empty-actions" /></template>
      </EmptyState>
    </slot>
  </component>
  <slot v-else />
</template>
