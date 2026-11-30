/** One series in a chart: a name for the legend and table, and its colour slot. */
export interface ChartSeries {
  /** The key of this series' number in each point's `values`. */
  key: string
  /** Its name in the legend, the tooltip and the table, e.g. "Failed". */
  label: string
  /**
   * Which of the eight chart colours (1–8). Default: the series' place in
   * the list. Set it so a series keeps its colour when others are filtered
   * out, e.g. failed sign-ins always red (8).
   */
  color?: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8
}

/** One point along the chart: a day, a month, a school. */
export interface ChartPoint {
  /** Short label under the bar or along the axis, e.g. "Mon". */
  label: string
  /** Full label for the tooltip and table, e.g. "Monday 24 November". Default `label`. */
  fullLabel?: string
  /** A number for each series, by its key. Missing counts as 0. */
  values: Record<string, number | null | undefined>
}

export function seriesColor(series: ChartSeries, index: number): string {
  const slot = series.color ?? Math.min(index + 1, 8)
  return `var(--color-chart-${slot})`
}

export const valueOf = (point: ChartPoint, key: string) => point.values[key] ?? 0

/**
 * A clean top for the value axis and the ticks up to it: 0, 5, 10, 15
 * rather than 0, 4.3, 8.6, 12.9. About `count` steps of 1, 2, 2.5 or 5 × 10ⁿ.
 */
export function niceScale(max: number, count = 4): { max: number; ticks: number[] } {
  if (!(max > 0)) return { max: 1, ticks: [0, 1] }
  const rough = max / count
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = ([1, 2, 2.5, 5, 10].find((m) => m * power >= rough) ?? 10) * power
  // Whole numbers only for counts: a step under 1 shows as 0, 0, 1, 1.
  const safeStep = max >= 1 && step < 1 ? 1 : step
  const top = Math.ceil(max / safeStep) * safeStep
  const ticks: number[] = []
  for (let v = 0; v <= top + safeStep / 2; v += safeStep) ticks.push(Number(v.toFixed(10)))
  return { max: top, ticks }
}
