import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { Inbox } from '@lucide/vue'
import AsyncState from './AsyncState.vue'
import Button from '../Button/Button.vue'
import Card from '../Card/Card.vue'

const meta = {
  title: 'Components/Data/AsyncState',
  component: AsyncState,
  tags: ['autodocs'],
  args: {
    loading: false,
    error: null,
    empty: false,
    emptyTitle: 'No applications yet',
    emptyDescription: 'Applications appear here as families send them.',
    emptyIcon: Inbox,
    retryable: true,
    card: true,
  },
  render: (args) => ({
    components: { AsyncState, Button, Card },
    setup: () => ({ args }),
    template: `
      <div class="max-w-xl">
        <AsyncState v-bind="args">
          <Card title="Applications">3 applications.</Card>
          <template #empty-actions><Button size="sm">Add an application</Button></template>
        </AsyncState>
      </div>`,
  }),
} satisfies Meta<typeof AsyncState>

export default meta
type Story = StoryObj<typeof meta>

/** Loaded, with something in it: the content. */
export const Loaded: Story = {}

export const Loading: Story = { args: { loading: true } }

/** Couldn't load: the reason and Try again (emits retry). */
export const Error: Story = { args: { error: 'The server took too long to answer.' } }

/** Loaded, with nothing in it: what goes here and what to do. */
export const Empty: Story = { args: { empty: true } }
