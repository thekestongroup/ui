import type { Meta, StoryObj } from '@storybook/vue3-vite'
import TypingIndicator, { type TypingIndicatorProps } from './TypingIndicator.vue'

const meta = {
  title: 'Components/Element/TypingIndicator',
  component: TypingIndicator,
  tags: ['autodocs'],
  args: { names: ['Sam'] },
} satisfies Meta<TypingIndicatorProps>

export default meta
type Story = StoryObj<typeof meta>

/** One person typing. */
export const Default: Story = {}

/** Two people. */
export const Two: Story = { args: { names: ['Sam', 'Bo'] } }

/** Three people. */
export const Three: Story = { args: { names: ['Sam', 'Bo', 'Priya'] } }

/** More than three: "Several people are typing…". */
export const Several: Story = { args: { names: ['Sam', 'Bo', 'Priya', 'Alex'] } }

/** Nobody: it keeps its height, so the message box above doesn't move. */
export const Nobody: Story = { args: { names: [] } }
