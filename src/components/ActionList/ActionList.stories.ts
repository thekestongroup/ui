import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { Building2, Search, UserRound } from '@lucide/vue'
import ActionList from './ActionList.vue'
import Avatar from '../Avatar/Avatar.vue'
import Badge from '../Badge/Badge.vue'
import Button from '../Button/Button.vue'
import Card from '../Card/Card.vue'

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

/**
 * Plain: no box, a line under each row, no arrows, and a note at the top
 * right ("Needs a code"). For a list that is the main thing on its card,
 * like Keston ID's account chooser.
 */
export const Plain: Story = {
  args: {
    label: 'Signed-in accounts',
    appearance: 'plain',
    chevron: false,
    items: [
      { key: '1', label: 'Ben Smith', description: 'ben.smith@keston.school' },
      { key: '2', label: 'Ben Smith', description: 'b.smith@kestontrust.org', note: 'Needs a code' },
      { key: '3', label: 'Ben Smith', description: 'ben@keston.school', note: 'Not a Keston Trust account', disabled: true },
      { key: '4', label: 'Ben Smith', description: 'ben@keston.me', disabledReason: "This app doesn't accept personal accounts" },
      { key: 'another', label: 'Use another account', icon: UserRound },
    ],
  },
  render: (args) => ({
    components: { ActionList, Avatar, Card },
    setup: () => ({ args }),
    template: `
      <Card>
        <ActionList v-bind="args">
          <template #leading="{ item }">
            <Avatar v-if="item.key !== 'another'" :user="{ name: item.label }" size="md" decorative />
            <span v-else class="flex size-10 shrink-0 items-center justify-center"><component :is="item.icon" class="size-5 text-ink/65" aria-hidden="true" /></span>
          </template>
        </ActionList>
      </Card>`,
  }),
}

/**
 * Inset: edge to edge in a Card with `padding="none"`, lined up with the
 * card's title, like an inset Table. For a list of things to open, e.g.
 * settings, each with its current value as the note.
 */
export const Inset: Story = {
  args: {
    label: 'Keston Social policies',
    inset: true,
    items: [
      { key: 'edit', label: 'Edit messages', description: 'Change their messages after sending them.', note: 'Custom policies · 2 rules', href: '#' },
      { key: 'outside', label: 'Messages with people outside', description: 'Message people in other organisations.', note: 'Everyone', href: '#' },
      { key: 'public', label: 'Public posts', description: 'Post publicly, and see public posts.', note: 'No one (Default)', href: '#' },
    ],
  },
  render: (args) => ({
    components: { ActionList, Card },
    setup: () => ({ args }),
    template: `
      <Card title="Policies" description="Who can do what in Keston Social." padding="none">
        <ActionList v-bind="args" />
      </Card>`,
  }),
}
