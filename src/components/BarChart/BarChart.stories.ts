import type { Meta, StoryObj } from '@storybook/vue3-vite'
import BarChart from './BarChart.vue'
import Card from '../Card/Card.vue'

const week = [
  { label: 'Mon', fullLabel: 'Monday 24 November', values: { success: 182, failed: 6 } },
  { label: 'Tue', fullLabel: 'Tuesday 25 November', values: { success: 201, failed: 3 } },
  { label: 'Wed', fullLabel: 'Wednesday 26 November', values: { success: 176, failed: 14 } },
  { label: 'Thu', fullLabel: 'Thursday 27 November', values: { success: 190, failed: 2 } },
  { label: 'Fri', fullLabel: 'Friday 28 November', values: { success: 158, failed: 4 } },
  { label: 'Sat', fullLabel: 'Saturday 29 November', values: { success: 12, failed: 0 } },
  { label: 'Sun', fullLabel: 'Sunday 30 November', values: { success: 9, failed: 1 } },
]

const meta = {
  title: 'Components/Data/BarChart',
  component: BarChart,
  tags: ['autodocs'],
  args: {
    label: 'Sign-ins this week',
    categoryLabel: 'Date',
    data: week,
    series: [
      { key: 'success', label: 'Succeeded' },
      { key: 'failed', label: 'Failed', color: 8 },
    ],
    stacked: true,
  },
  render: (args) => ({
    components: { BarChart, Card },
    setup: () => ({ args }),
    template: `
      <Card title="Sign-ins this week" description="Succeeded and failed, by day." class="max-w-2xl">
        <BarChart v-bind="args" />
      </Card>`,
  }),
} satisfies Meta<typeof BarChart>

export default meta
type Story = StoryObj<typeof meta>

/** Stacked: the parts of each day's total. Hover a column for its numbers; "Show as table" for all of them. */
export const Default: Story = {}

/** Side by side, to compare the series rather than see the total. */
export const SideBySide: Story = { args: { stacked: false } }

/** One series: no legend, as the Card's title says what it is. */
export const OneSeries: Story = {
  args: {
    label: 'Applications by year group',
    categoryLabel: 'Year group',
    data: [
      { label: 'Y7', fullLabel: 'Year 7', values: { count: 142 } },
      { label: 'Y8', fullLabel: 'Year 8', values: { count: 18 } },
      { label: 'Y9', fullLabel: 'Year 9', values: { count: 23 } },
      { label: 'Y10', fullLabel: 'Year 10', values: { count: 11 } },
      { label: 'Y12', fullLabel: 'Year 12', values: { count: 87 } },
    ],
    series: [{ key: 'count', label: 'Applications' }],
  },
}
