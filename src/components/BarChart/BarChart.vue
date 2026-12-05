<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'
import { useI18n } from 'vue-i18n'
import { cn } from '../../lib/cn'
import { niceScale, seriesColor, valueOf, type ChartPoint, type ChartSeries } from '../../lib/chart'
import ChartData from './ChartData.vue'

/**
 * Amounts compared across a few categories or days, as columns: sign-ins per
 * day, applications per year group. One series, or several stacked (the
 * parts of a whole, e.g. succeeded and failed) or side by side.
 *
 * Every chart carries its numbers as a table: always there for screen
 * readers, and shown to anyone with "Show as table". Hovering a column shows
 * its values. Put it in a Card whose title says what it shows.
 *
 * Colours come from the chart palette (chart-1 to chart-8), in order unless a
 * series sets its own `color`.
 */
export interface BarChartProps {
  /** What the chart shows, e.g. "Sign-ins this week". The table's caption; not shown (the Card's title says it). */
  label: string
  /** One point per column, in order. */
  data: ChartPoint[]
  /** The numbers in each point. One series needs no legend; two or more get one. */
  series: ChartSeries[]
  /** With several series: stack them in one column (default), or put them side by side. */
  stacked?: boolean
  /** Heading of the table's first column, e.g. "Date". Default "Category". */
  categoryLabel?: string
  /** Height of the plot in px. */
  height?: number
  /** How values are written on the axis, in tooltips and the table. Default: whole numbers in the app's language. */
  format?: (value: number) => string
  class?: HTMLAttributes['class']
}

const { t, locale } = useI18n()
const props = withDefaults(defineProps<BarChartProps>(), {
  stacked: true,
  height: 160
})

const numberFormat = computed(() => new Intl.NumberFormat(locale.value))
const fmt = (value: number) => (props.format ? props.format(value) : numberFormat.value.format(value))

// The tallest column decides the axis: the stack's total, or the biggest bar.
const largest = computed(() =>
  Math.max(
    0,
    ...props.data.map((point) =>
      props.stacked
        ? props.series.reduce((sum, s) => sum + valueOf(point, s.key), 0)
        : Math.max(0, ...props.series.map((s) => valueOf(point, s.key)))
    )
  )
)
const scale = computed(() => niceScale(largest.value))
const percent = (value: number) => (value / scale.value.max) * 100

// Each column's bars (or stacked parts), bottom first, leaving out zeros.
const columns = computed(() =>
  props.data.map((point) => ({
    point,
    parts: props.series
      .map((s, i) => ({ series: s, value: valueOf(point, s.key), color: seriesColor(s, i) }))
      .filter((part) => part.value > 0)
  }))
)

const total = (parts: { value: number }[]) => parts.reduce((sum, p) => sum + p.value, 0)
</script>

<template>
  <div :class="cn('flex flex-col gap-3', props.class)">
    <!-- The plot, hidden from screen readers: ChartData's table has the same numbers. -->
    <div class="flex gap-2" aria-hidden="true">
      <!-- Value axis: clean ticks, right-aligned, level with their gridlines. -->
      <div class="relative w-8 shrink-0 text-right text-xs text-ink/65 tabular-nums" :style="{ height: `${height}px` }">
        <span
          v-for="tick in scale.ticks"
          :key="tick"
          class="absolute right-0 translate-y-1/2 leading-none"
          :style="{ bottom: `${percent(tick)}%` }"
        >{{ fmt(tick) }}</span>
      </div>

      <div class="flex min-w-0 flex-1 flex-col gap-1.5">
        <div class="relative" :style="{ height: `${height}px` }">
          <!-- Gridlines: hairlines, recessive. -->
          <div
            v-for="tick in scale.ticks"
            :key="tick"
            class="absolute inset-x-0 h-px bg-ink/10"
            :style="{ bottom: `${percent(tick)}%` }"
          />
          <div class="absolute inset-0 flex">
            <!-- A column: the whole slot is the hover target; the bars sit in its middle. -->
            <div
              v-for="(column, c) in columns"
              :key="c"
              class="group/column relative isolate hover:z-20 flex h-full min-w-0 flex-1 items-end justify-center px-0.5"
            >
              <!-- Stacked: one bar, parts 2px apart (the surface showing through). -->
              <div v-if="stacked" class="flex w-full max-w-6 flex-col-reverse gap-0.5" :style="{ height: `${percent(total(column.parts))}%` }">
                <div
                  v-for="(part, p) in column.parts"
                  :key="part.series.key"
                  :class="cn('w-full min-h-px', p === column.parts.length - 1 && 'rounded-t-sm')"
                  :style="{ flexGrow: part.value, flexBasis: 0, background: part.color }"
                />
              </div>
              <!-- Side by side: a bar each, 2px apart. -->
              <div v-else class="flex h-full w-full items-end justify-center gap-0.5">
                <div
                  v-for="part in column.parts"
                  :key="part.series.key"
                  class="w-full max-w-6 rounded-t-sm"
                  :style="{ height: `${percent(part.value)}%`, background: part.color }"
                />
              </div>

              <!-- Tooltip on hover: the full label and every series' value. -->
              <div
                class="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden w-max max-w-56 -translate-x-1/2 flex-col gap-1 rounded-lg border border-ink/10 bg-surface-elevated px-2.5 py-1.5 text-xs text-ink shadow-md group-hover/column:flex"
              >
                <span class="font-bold">{{ column.point.fullLabel ?? column.point.label }}</span>
                <span v-for="(s, i) in series" :key="s.key" class="flex items-center gap-1.5">
                  <span class="size-2 rounded-sm" :style="{ background: seriesColor(s, i) }" />
                  {{ s.label }}<span class="ml-auto pl-3 tabular-nums">{{ fmt(valueOf(column.point, s.key)) }}</span>
                </span>
              </div>
              <!-- Hover highlight behind the bars. -->
              <div class="absolute inset-0 -z-10 rounded-sm transition-colors group-hover/column:bg-hover" />
            </div>
          </div>
        </div>
        <!-- Category labels under their columns. -->
        <div class="flex text-xs text-ink/65">
          <span v-for="(column, c) in columns" :key="c" class="min-w-0 flex-1 truncate px-0.5 text-center">{{ column.point.label }}</span>
        </div>
      </div>
    </div>

    <ChartData
      :label="label"
      :category-label="categoryLabel ?? t('ui.chart.category')"
      :series="series"
      :data="data"
      :format="fmt"
    />
  </div>
</template>
