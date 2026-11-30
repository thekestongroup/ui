import type { Meta, StoryObj } from '@storybook/vue3-vite'
import ResultState from './ResultState.vue'
import Button from '../Button/Button.vue'
import Card from '../Card/Card.vue'

const meta = {
  title: 'Components/Data/ResultState',
  component: ResultState,
  tags: ['autodocs'],
  args: {
    type: 'success',
    title: '3 users added',
    description: "They'll get an email with how to sign in for the first time.",
    focus: false,
  },
  render: (args) => ({
    components: { ResultState, Button, Card },
    setup: () => ({ args }),
    template: `
      <Card class="max-w-xl">
        <ResultState v-bind="args">
          <template #actions>
            <Button>Add more users</Button>
            <Button variant="primary">Done</Button>
          </template>
        </ResultState>
      </Card>`,
  }),
} satisfies Meta<typeof ResultState>

export default meta
type Story = StoryObj<typeof meta>

export const Success: Story = {}

/** Nothing happened. */
export const Error: Story = {
  args: { type: 'error', title: 'Nobody was added', description: 'Every email address is already in use. Check the list and try again.' },
}

/** Partly worked: say what didn't. */
export const Warning: Story = {
  args: { type: 'warning', title: '2 of 3 users added', description: "jo@keston.school couldn't be added: that email is already in use." },
}
