import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { Building2, Search } from '@lucide/vue'
import ActionList from './ActionList.vue'
import Avatar from '../Avatar/Avatar.vue'
import Badge from '../Badge/Badge.vue'
import Button from '../Button/Button.vue'

const meta = {
  title: 'Components/Navigation/ActionList',
  component: ActionList,
  tags: ['autodocs'],
  args: {
    label: 'Your organisations',
    items: [
      { label: 'The Keston School', description: 'keston.school', icon: Building2, current: true },
      { label: 'Keston Prep', description: 'prep.keston.school', icon: Building2 },
      { label: 'Keston Sixth Form', description: "You don't have access to manage it", icon: Building2, disabled: true },
      { label: 'Browse all organisations', description: 'Search every organisation on Keston', icon: Search },
    ],
  },
  decorators: [() => ({ template: '<div class="max-w-md"><story /></div>' })],
} satisfies Meta<typeof ActionList>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Accounts: an Avatar in the leading slot, a Badge after the name, one switching. */
export const Accounts: Story = {
  args: {
    label: 'Signed-in accounts',
    items: [
      { key: '1', label: 'Ben Smith', description: 'ben.smith@keston.school' },
      { key: '2', label: 'Jo Bloggs', description: 'jo.bloggs@keston.school', loading: true },
    ],
  },
  render: (args) => ({
    components: { ActionList, Avatar, Badge },
    setup: () => ({ args }),
    template: `
      <ActionList v-bind="args">
        <template #leading="{ item }"><Avatar :user="{ name: item.label }" size="md" decorative /></template>
        <template #badges="{ item }"><Badge v-if="item.key === '1'" size="sm" color="green">Using now</Badge></template>
      </ActionList>`,
  }),
}

/** A second action beside a row, outside its button: e.g. Leave. */
export const WithAfter: Story = {
  render: (args) => ({
    components: { ActionList, Button },
    setup: () => ({ args }),
    template: `
      <ActionList v-bind="args">
        <template #after="{ item }"><Button v-if="item.label === 'Keston Prep'" size="sm">Leave</Button></template>
      </ActionList>`,
  }),
}
