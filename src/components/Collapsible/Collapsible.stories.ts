import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Collapsible from './Collapsible.vue'
import Input from '../Input/Input.vue'
import Switch from '../Switch/Switch.vue'

const meta = {
  title: 'Components/Element/Collapsible',
  component: Collapsible,
  tags: ['autodocs'],
  args: { title: 'Advanced options', defaultOpen: false, divided: false, disabled: false },
  render: (args) => ({
    components: { Collapsible, Input, Switch },
    setup: () => ({ args }),
    template: `
      <div class="max-w-xl">
        <Collapsible v-bind="args">
          <Input label="Issuer name" helper="Shown in people's authenticator apps." />
          <Switch label="Include backup codes" />
        </Collapsible>
      </div>`,
  }),
} satisfies Meta<typeof Collapsible>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

export const Open: Story = { args: { defaultOpen: true } }

/** At the end of a form, with a line above it. */
export const Divided: Story = { args: { divided: true, title: 'Customise rules' } }
