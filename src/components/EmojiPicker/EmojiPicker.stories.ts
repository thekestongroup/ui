import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import EmojiPicker from './EmojiPicker.vue'
import EmojiText from '../EmojiText/EmojiText.vue'
import Card from '../Card/Card.vue'

const meta = {
  title: 'Components/Form/EmojiPicker',
  component: EmojiPicker,
  tags: ['autodocs'],
  render: (args) => ({
    components: { EmojiPicker, EmojiText, Card },
    setup() {
      const picked = ref<string[]>([])
      return { args, picked }
    },
    template: `<div class="flex flex-col gap-3">
      <Card class="w-fit p-0"><EmojiPicker v-bind="args" @pick="(e, name) => picked.push(e + ' :' + name + ':')" /></Card>
      <p class="text-sm">Picked: <EmojiText :text="picked.join('  ')" :jumbo="false" /></p>
    </div>`,
  }),
} satisfies Meta<typeof EmojiPicker>

export default meta
type Story = StoryObj<typeof meta>

/** Search by Discord's names (":joy:", "rofl") or other words ("laugh"); categories down the side. */
export const Default: Story = {}

/** With the emoji you use most at the top. */
export const FrequentlyUsed: Story = { args: { recent: ['😂', '👍', '❤️', '🔥', '👀', '🙏', '😭', '💀'] } }

/** Only some emoji allowed, e.g. an organisation's set list. */
export const Limited: Story = { args: { only: ['👍', '👎', '✅', '❌', '👀', '🎉'] } }

/** On a phone, in place of the keyboard: categories along the bottom, bigger emoji, and a delete key. */
export const Phone: Story = {
  args: { nav: 'bottom', backspace: true, recent: ['😂', '👍', '❤️', '🔥', '👀'], class: 'w-[23rem] h-[28rem]' },
  globals: { viewport: { value: 'mobile1' } },
}

/**
 * `flush`: no space at the sides of the search box, inside a panel with its
 * own padding. The search box's focus ring isn't cut off at its edges.
 */
export const Flush: Story = {
  args: { flush: true },
  render: (args) => ({
    components: { EmojiPicker, Card },
    setup: () => ({ args }),
    template: `<Card class="w-fit"><EmojiPicker v-bind="args" /></Card>`,
  }),
  play: async ({ canvasElement }) => {
    canvasElement.querySelector<HTMLInputElement>('input')?.focus()
  },
}
