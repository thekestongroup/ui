import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import AudioPlayer, { type AudioPlayerProps } from './AudioPlayer.vue'
// Short spoken clips to try it with (Storybook only; not in the package).
import voiceNote from '../../../.storybook/assets/voice-note.m4a?url'
import shortNote from '../../../.storybook/assets/short-note.m4a?url'

// A made-up waveform for the Waveform story: in an app, work the heights out
// from the recording when it's made.
const waveform = Array.from({ length: 48 }, (_, i) =>
  Math.abs(Math.sin(i * 0.55) * 0.7 + Math.sin(i * 1.7) * 0.3)
)

const meta = {
  title: 'Components/Element/AudioPlayer',
  component: AudioPlayer,
  tags: ['autodocs'],
  argTypes: {
    preload: { control: 'inline-radio', options: ['metadata', 'none', 'auto'] },
  },
  args: { src: voiceNote, label: 'Voice message from Sam', preload: 'metadata' },
  decorators: [() => ({ template: '<div class="max-w-sm"><story /></div>' })],
} satisfies Meta<AudioPlayerProps>

export default meta
type Story = StoryObj<typeof meta>

/** Playground: a voice message. Press play, drag or click the bar, or focus it and use the arrow keys. */
export const Default: Story = {}

/** With `waveform`: the bar is the recording's shape and fills as it plays. */
export const Waveform: Story = {
  args: { waveform },
}

/**
 * `preload="none"` loads nothing until play (e.g. to save mobile data). Give
 * `duration` so the length still shows; the spinner shows while it loads.
 */
export const LoadOnPlay: Story = {
  args: { preload: 'none', duration: 11 },
}

/** Only one plays at a time: start one and the other pauses. `v-model:rate` keeps the speed between them. */
export const Conversation: Story = {
  render: () => ({
    components: { AudioPlayer },
    setup: () => ({ voiceNote, shortNote, rate: ref(1) }),
    template: `
      <div class="flex flex-col gap-4">
        <AudioPlayer :src="voiceNote" label="Voice message from Sam" v-model:rate="rate" />
        <AudioPlayer :src="shortNote" label="Voice message from Alex" v-model:rate="rate" />
      </div>`,
  }),
}

/** The recording couldn't be loaded: pressing play tries again. */
export const Failed: Story = {
  args: { src: '/missing-recording.m4a', label: 'Voice message from Sam' },
}
