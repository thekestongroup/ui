import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { LifeBuoy } from '@lucide/vue'
import Alert from './Alert.vue'
import Button from '../Button/Button.vue'

const meta = {
  title: 'Components/Element/Alert',
  component: Alert,
  tags: ['autodocs'],
  args: {
    type: 'info',
    title: 'Term dates have changed',
    description: 'The autumn term now starts on Wednesday 3 September.',
    appearance: 'card',
    dismissible: false,
    live: false,
  },
  decorators: [() => ({ template: '<div class="max-w-2xl"><story /></div>' })],
} satisfies Meta<typeof Alert>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** The four types, each with its own icon and colour, and its name for screen readers. */
export const Types: Story = {
  render: () => ({
    components: { Alert },
    template: `
      <div class="flex flex-col gap-3">
        <Alert type="info" title="Term dates have changed" description="The autumn term now starts on Wednesday 3 September." />
        <Alert type="success" title="All services are running" />
        <Alert type="warning" title="Keston Admin is slow at the moment" description="We're looking into it. Your changes are still saved." />
        <Alert type="error" title="3 students couldn't be moved" description="Their year group is missing. Add it, then try again." />
      </div>`,
  }),
}

/** With actions on the right (under the text on narrow screens). */
export const WithActions: Story = {
  render: () => ({
    components: { Alert, Button },
    template: `
      <Alert type="warning" title="Your password expires in 7 days" description="Choose a new one before it does.">
        <template #actions><Button size="sm">Change password</Button></template>
      </Alert>`,
  }),
}

/** Banner: full width, under the Header, for something about the whole app. */
export const Banner: Story = {
  decorators: [() => ({ template: '<div><story /></div>' })],
  render: () => ({
    components: { Alert, Button },
    setup: () => ({ LifeBuoy }),
    template: `
      <Alert appearance="banner" :icon="LifeBuoy">
        You're using a Keston support account in <b>The Keston School</b> until 17:30.
        <template #actions><Button size="sm">End session</Button></template>
      </Alert>`,
  }),
}

export const Dismissible: Story = { args: { dismissible: true } }
