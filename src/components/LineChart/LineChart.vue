<script setup lang="ts">
import { computed, type HTMLAttributes } from 'vue'
import { useI18n } from 'vue-i18n'
import { cn } from '../../lib/cn'
import { niceScale, seriesColor, valueOf, type ChartPoint, type ChartSeries } from '../../lib/chart'
import ChartData from '../BarChart/ChartData.vue'

/**
 * Change over time as lines: applications per week across a term,
 * attendance by month. One series, or a few to compare (up to four reads
 * well; past that, use separate charts).
 *
 * Every chart carries its numbers as a table: always there for screen
 * readers, and shown to anyone with "Show as table". Hovering shows a line
 * across the chart and every series' value at that point. Put it in a Card
 * whose title says what it shows.
 *
 * Colours come from the chart palette (chart-1 to chart-8), in order unless a
 * series sets its own `color`.
 */
export interface LineChartProps {
  /** What the chart shows, e.g. "Applications per week". The table's caption; not shown (the Card's title says it). */
  label: string
  /** One point per step along the bottom, in order (oldest first). */
  data: ChartPoint[]
  /** The lines. One series needs no legend; two or more get one. */
  series: ChartSeries[]
  /** A light wash under a single line, to show it as an amount. */
  area?: boolean
  /** Heading of the table's first column, e.g. "Week". Default "Category". */
  categoryLabel?: string
  /** Height of the plot in px. */
  height?: number
  /** How values are written on the axis, in tooltips and the table. Default: whole numbers in the app's language. */
  format?: (value: number) => string
  class?: HTMLAttributes['class']
}

const { t, locale } = useI18n()
const props = withDefaults(defineProps<LineChartProps>(), {
  height: 160
})

const numberFormat = computed(() => new Intl.NumberFormat(locale.value))
const fmt = (value: number) => (props.format ? props.format(value) : numberFormat.value.format(value))

const scale = computed(() =>
  niceScale(Math.max(0, ...props.data.flatMap((point) => props.series.map((s) => valueOf(point, s.key)))))
)

// Positions in percent of the plot: x along, y up from the bottom.
const count = computed(() => props.data.length)
const xAt = (i: number) => (count.value > 1 ? (i / (count.value - 1)) * 100 : 50)
const yAt = (value: number) => (value / scale.value.max) * 100

const lines = computed(() =>
  props.series.map((s, i) => {
    const points = props.data.map((point, p) => `${xAt(p)},${100 - yAt(valueOf(point, s.key))}`)
    return {
      series: s,
      color: seriesColor(s, i),
      points: points.join(' '),
      // Closed down to the baseline, for the wash.
      area: `0,100 ${points.join(' ')} ${xAt(count.value - 1)},100`,
      last: count.value ? yAt(valueOf(props.data[count.value - 1], s.key)) : 0
    }
  })
)

// Labels along the bottom: at most about seven, evenly spaced, so they don't collide.
const labelEvery = computed(() => Math.max(1, Math.ceil(count.value / 7)))
// The last point is always labelled; a regular one too close to it is skipped.
const showLabel = (i: number) =>
  i === count.value - 1 || (i % labelEvery.value === 0 && count.value - 1 - i >= labelEvery.value)
</script>

<template>
  <div :class="cn('flex flex-col gap-3', props.class)">
    <!-- The plot, hidden from screen readers: ChartData's table has the same numbers. -->
    <div class="flex gap-2" aria-hidden="true">
      <div class="relative w-8 shrink-0 text-right text-xs text-ink/65 tabular-nums" :style="{ height: `${height}px` }">
        <span
          v-for="tick in scale.ticks"
          :key="tick"
          class="absolute right-0 translate-y-1/2 leading-none"
          :style="{ bottom: `${yAt(tick)}%` }"
        >{{ fmt(tick) }}</span>
      </div>

      <div class="flex min-w-0 flex-1 flex-col gap-1.5">
        <div class="relative" :style="{ height: `${height}px` }">
          <div
            v-for="tick in scale.ticks"
            :key="tick"
            class="absolute inset-x-0 h-px bg-ink/10"
            :style="{ bottom: `${yAt(tick)}%` }"
          />
          <!-- Lines: stretched to the plot, with strokes kept at 2px. -->
          <svg class="absolute inset-0 size-full overflow-visible" viewBox="0 0 100 100" preserveAspectRatio="none">
            <polygon
              v-if="area && lines.length === 1"
              :points="lines[0].area"
              :fill="lines[0].color"
              fill-opacity="0.1"
            />
            <polyline
              v-for="line in lines"
              :key="line.series.key"
              :points="line.points"
              fill="none"
              :stroke="line.color"
              stroke-width="2"
              stroke-linejoin="round"
              stroke-linecap="round"
              vector-effect="non-scaling-stroke"
            />
          </svg>
          <!-- End dots: 8px, with a ring of the surface so they stand clear of the lines. -->
          <span
            v-for="line in lines"
            :key="line.series.key"
            class="absolute size-2 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-surface"
            :style="{ left: `${xAt(count - 1)}%`, bottom: `${line.last}%`, background: line.color }"
          />

          <!-- Hover: a slice per point. Shows a line across, a dot on each series and the values. -->
          <div
            v-for="(point, i) in data"
            :key="i"
            class="group/point absolute inset-y-0 hover:z-20"
            :style="{ left: `${count > 1 ? xAt(i) - 50 / (count - 1) : 0}%`, width: `${count > 1 ? 100 / (count - 1) : 100}%` }"
          >
            <div class="absolute inset-y-0 left-1/2 hidden w-px bg-ink/25 group-hover/point:block" />
            <span
              v-for="line in lines"
              :key="line.series.key"
              class="absolute left-1/2 hidden size-2 -translate-x-1/2 translate-y-1/2 rounded-full ring-2 ring-surface group-hover/point:block"
              :style="{ bottom: `${yAt(valueOf(point, line.series.key))}%`, background: line.color }"
            />
            <div
              class="pointer-events-none absolute bottom-full left-1/2 mb-1 hidden w-max max-w-56 -translate-x-1/2 flex-col gap-1 rounded-lg border border-ink/10 bg-surface-elevated px-2.5 py-1.5 text-xs text-ink shadow-md group-hover/point:flex"
            >
              <span class="font-bold">{{ point.fullLabel ?? point.label }}</span>
              <span v-for="(s, si) in series" :key="s.key" class="flex items-center gap-1.5">
                <span class="size-2 rounded-full" :style="{ background: seriesColor(s, si) }" />
                {{ s.label }}<span class="ml-auto pl-3 tabular-nums">{{ fmt(valueOf(point, s.key)) }}</span>
              </span>
            </div>
          </div>
        </div>
        <!-- Labels along the bottom, under their points. -->
        <div class="relative h-4 text-xs text-ink/65">
          <template v-for="(point, i) in data" :key="i">
            <span
              v-if="showLabel(i)"
              class="absolute whitespace-nowrap"
              :class="i === 0 && count > 1 ? '' : i === count - 1 && count > 1 ? '-translate-x-full' : '-translate-x-1/2'"
              :style="{ left: `${xAt(i)}%` }"
            >{{ point.label }}</span>
          </template>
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
