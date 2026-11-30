import type { Meta, StoryObj } from '@storybook/vue3-vite'
import LineChart from './LineChart.vue'
import Card from '../Card/Card.vue'

const weeks = Array.from({ length: 12 }, (_, i) => ({
  label: `W${i + 1}`,
  fullLabel: `Week ${i + 1}`,
  values: {
    thisYear: [12, 18, 25, 31, 44, 52, 61, 58, 70, 83, 91, 104][i],
    lastYear: [10, 14, 20, 29, 35, 41, 50, 55, 60, 66, 73, 80][i],
  },
}))

const meta = {
  title: 'Components/Data/LineChart',
  component: LineChart,
  tags: ['autodocs'],
  args: {
    label: 'Applications per week',
    categoryLabel: 'Week',
    data: weeks,
    series: [
      { key: 'thisYear', label: 'This year' },
      { key: 'lastYear', label: 'Last year' },
    ],
    area: false,
  },
  render: (args) => ({
    components: { LineChart, Card },
    setup: () => ({ args }),
    template: `
      <Card title="Applications per week" description="This admissions round against last year's." class="max-w-2xl">
        <LineChart v-bind="args" />
      </Card>`,
  }),
} satisfies Meta<typeof LineChart>

export default meta
type Story = StoryObj<typeof meta>

/** Two lines to compare. Hover for the values at a week; "Show as table" for all of them. */
export const Default: Story = {}

/** One line with a light wash under it. */
export const OneSeriesWithArea: Story = {
  args: { series: [{ key: 'thisYear', label: 'Applications' }], area: true },
}
