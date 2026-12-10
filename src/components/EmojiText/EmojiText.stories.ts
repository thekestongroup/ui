import type { Meta, StoryObj } from '@storybook/vue3-vite'
import EmojiText from './EmojiText.vue'

const meta = {
  title: 'Components/Element/EmojiText',
  component: EmojiText,
  tags: ['autodocs'],
  args: { text: 'That was so funny 😂😂 see you at 7 👍 🏳️‍🌈 👨‍👩‍👧' },
  render: (args) => ({ components: { EmojiText }, setup: () => ({ args }), template: '<p class="text-sm"><EmojiText v-bind="args" /></p>' }),
} satisfies Meta<typeof EmojiText>

export default meta
type Story = StoryObj<typeof meta>

/** Emoji in text, drawn with Twemoji so every device shows the same. */
export const Default: Story = {}

/** Only emoji: drawn big, like Discord. */
export const Jumbo: Story = { args: { text: '🎉🔥😂' } }
