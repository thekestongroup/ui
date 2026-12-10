import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { onUnmounted, ref } from 'vue'
import Card from '../Card/Card.vue'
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

/** With `waveform`: the bar is the recording's shape, and the parts listened to are coloured in as it plays. */
export const Waveform: Story = {
  args: { waveform },
}

/**
 * Watching a friend listen, from start / stop / jump events only: their
 * heard parts are a light blue overlay, their playhead a blue line that moves
 * by itself while they play, and yours stay the accent colour (press play).
 * Here a script stands in for them: they play from the start, pause at 3.2s
 * (the event arrives late, so the guess overshoots and slides back), jump to
 * 6s and play, then stop at 9s.
 */
export const FriendListening: Story = {
  render: (args) => ({
    components: { AudioPlayer },
    setup() {
      const marker = ref<number>()
      const playing = ref(false)
      const theirs = ref<Array<[number, number]>>([])
      const mine = ref<Array<[number, number]>>([])
      const script: Array<[number, () => void]> = [
        [0, () => ((theirs.value = []), (marker.value = 0), (playing.value = true))],
        [4000, () => ((theirs.value = [[0, 3.2]]), (marker.value = 3.2), (playing.value = false))],
        [6000, () => ((marker.value = 6), (playing.value = true))],
        [9000, () => ((theirs.value = [[0, 3.2], [6, 9]]), (marker.value = 9), (playing.value = false))],
        [12000, () => (marker.value = undefined)],
      ]
      const timers: ReturnType<typeof setTimeout>[] = []
      const run = () => {
        for (const [at, act] of script) timers.push(setTimeout(act, at))
        timers.push(setTimeout(run, 13000))
      }
      run()
      onUnmounted(() => timers.forEach(clearTimeout))
      return { args, marker, playing, theirs, mine, waveform }
    },
    template: `<div class="flex flex-col gap-3">
      <AudioPlayer v-bind="args" :waveform="waveform" v-model:listened="mine" :marker="marker" :marker-playing="playing" :marker-listened="theirs" />
      <AudioPlayer v-bind="args" label="Voice message from Sam (line)" :marker="marker" :marker-playing="playing" :marker-listened="theirs" />
    </div>`,
  }),
}

/**
 * Listened to before: `v-model:listened` (here the start and a bit in the
 * middle) shows what's been heard, and skipped parts stay grey. It updates as
 * it plays; save it to show the same next time.
 */
export const Listened: Story = {
  render: (args) => ({
    components: { AudioPlayer },
    setup: () => ({ args, listened: ref<Array<[number, number]>>([[0, 3], [5.5, 7]]) }),
    template: `<div class="flex flex-col gap-3">
      <AudioPlayer v-bind="args" :waveform="waveform" v-model:listened="listened" />
      <AudioPlayer v-bind="args" label="Voice message from Sam (line)" v-model:listened="listened" />
      <p class="text-xs text-ink/65">Listened: {{ listened.map(([a, b]) => a.toFixed(1) + '–' + b.toFixed(1) + 's').join(', ') || 'nothing yet' }}</p>
    </div>`,
    data: () => ({ waveform }),
  }),
}

/**
 * `v-model:trim`: two handles to trim the start and end, e.g. a voice message
 * before it's sent. The parts left out are dimmed and skipped when it plays;
 * moving a handle plays from there. With the keyboard, focus a handle and use
 * the arrow keys (Shift for a second at a time).
 */
export const Trim: Story = {
  render: (args) => ({
    components: { AudioPlayer },
    setup: () => ({ args, trim: ref<[number, number]>([1, 8]) }),
    template: `<div class="flex flex-col gap-3">
      <AudioPlayer v-bind="args" :waveform="waveform" v-model:trim="trim" />
      <AudioPlayer v-bind="args" label="Voice message (line)" v-model:trim="trim" />
      <p class="text-xs text-ink/65">Keeping {{ trim[0].toFixed(1) }}s to {{ trim[1].toFixed(1) }}s</p>
    </div>`,
    data: () => ({ waveform }),
  }),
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

/**
 * Its outline and surface make it fit anywhere: on the page background, in a
 * chat message (shown hovered), and on a card.
 */
export const Placements: Story = {
  render: () => ({
    components: { AudioPlayer, Card },
    setup: () => ({ voiceNote, shortNote }),
    template: `
      <div class="flex flex-col gap-6">
        <div class="flex flex-col gap-2 rounded-lg bg-background p-4">
          <p class="text-xs text-ink/65">Page background</p>
          <AudioPlayer :src="voiceNote" label="Voice message from Sam" class="max-w-sm" />
        </div>
        <div class="flex rounded-lg bg-hover p-3">
          <div class="flex min-w-0 flex-1 flex-col gap-1">
            <p class="text-sm font-bold">Sam Patel <span class="text-xs font-normal text-ink/65">Today at 09:41</span></p>
            <AudioPlayer :src="shortNote" label="Voice message from Sam" class="max-w-sm" />
          </div>
        </div>
        <Card>
          <div class="flex flex-col gap-2">
            <p class="text-sm font-bold">Recording from the meeting</p>
            <AudioPlayer :src="voiceNote" label="Recording from the meeting" />
          </div>
        </Card>
      </div>`,
  }),
}
