<script setup lang="ts">
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { seriesColor, valueOf, type ChartPoint, type ChartSeries } from '../../lib/chart'

/**
 * The parts every Keston chart shares, under the plot: the legend (for two
 * or more series), a button to see the numbers as a table, and the table.
 * The table is always there for screen readers; the button shows it to
 * everyone (keyboard users can't hover for tooltips). Internal: used by
 * BarChart and LineChart.
 */
const props = defineProps<{
  /** The chart's name: the table's caption. */
  label: string
  /** Heading of the table's first column, e.g. "Date". */
  categoryLabel: string
  series: ChartSeries[]
  data: ChartPoint[]
  format: (value: number) => string
}>()

const { t } = useI18n()
const showTable = ref(false)
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-1">
      <!-- The legend: hidden from screen readers, which get the table's headings. -->
      <ul v-if="series.length > 1" class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/65" aria-hidden="true">
        <li v-for="(s, i) in series" :key="s.key" class="flex items-center gap-1.5">
          <span class="size-2.5 rounded-sm" :style="{ background: seriesColor(s, i) }" />{{ s.label }}
        </li>
      </ul>
      <button
        type="button"
        class="ml-auto cursor-pointer rounded-sm text-xs text-ink/65 underline underline-offset-2 transition-colors hover:text-ink outline-2 outline-offset-1 outline-transparent focus-visible:outline-focus"
        :aria-expanded="showTable"
        @click="showTable = !showTable"
      >
        {{ showTable ? t('ui.chart.hideTable') : t('ui.chart.showTable') }}
      </button>
    </div>
    <!-- The numbers. For screen readers always; for everyone with the button. -->
    <div :class="showTable ? 'overflow-x-auto' : 'sr-only'">
      <table class="w-full text-left text-xs tabular-nums">
        <caption class="sr-only">{{ props.label }}</caption>
        <thead class="text-ink/65">
          <tr class="border-b border-ink/10">
            <th scope="col" class="py-1.5 pr-4 font-normal">{{ categoryLabel }}</th>
            <th v-for="s in series" :key="s.key" scope="col" class="py-1.5 pr-4 text-right font-normal">{{ s.label }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="point in data" :key="point.label" class="border-b border-ink/10 last:border-b-0">
            <th scope="row" class="py-1.5 pr-4 font-normal">{{ point.fullLabel ?? point.label }}</th>
            <td v-for="s in series" :key="s.key" class="py-1.5 pr-4 text-right">{{ format(valueOf(point, s.key)) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
