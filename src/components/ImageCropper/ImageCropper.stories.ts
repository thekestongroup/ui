import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { expect, fireEvent, userEvent, waitFor, within } from 'storybook/test'
import { onUnmounted, ref } from 'vue'
import Avatar from '../Avatar/Avatar.vue'
import Button from '../Button/Button.vue'
import ImageCropper, { type ImageCropperProps } from './ImageCropper.vue'
import type { Rect } from './cropMath'
// Pictures to try it with (Storybook only; not in the package).
import portrait from '../../../.storybook/assets/portrait.svg?url'
import landscape from '../../../.storybook/assets/landscape.svg?url'

const meta = {
  title: 'Components/Form/ImageCropper',
  component: ImageCropper,
  tags: ['autodocs'],
  argTypes: {
    overlay: { control: 'inline-radio', options: ['none', 'circle'] },
    aspect: { control: { type: 'number', step: 0.25 } },
  },
  args: { src: landscape, overlay: 'none', maxZoom: 4 },
  decorators: [() => ({ template: '<div class="max-w-md"><story /></div>' })],
} satisfies Meta<ImageCropperProps>

export default meta
type Story = StoryObj<typeof meta>

// Waits for the picture to load: the zoom slider is ready once it has.
async function ready(canvasElement: HTMLElement) {
  const canvas = within(canvasElement)
  const slider = canvas.getByRole('slider', { name: 'Zoom' })
  await waitFor(() => expect(slider).toHaveAttribute('tabindex', '0'), { timeout: 5000 })
  return { canvas, slider }
}

/**
 * Playground: any shape. Drag the picture to move it, scroll or pinch to
 * zoom, and drag the box's corners and edges to crop. With the keyboard:
 * Tab to the picture (arrows move it, + and − zoom), the crop area (arrows
 * move it, Shift and arrows resize it) and the zoom slider.
 */
export const Default: Story = {}

/**
 * A profile picture: `aspect` 1 and `overlay="circle"`. The circle shows how
 * the round Avatar will look, with the corners outside it a little darker.
 * The crop (`v-model:crop`, in the picture's own pixels) is shown below.
 */
export const ProfilePicture: Story = {
  args: { src: portrait, aspect: 1, overlay: 'circle', label: 'Crop your profile picture' },
  render: (args) => ({
    components: { ImageCropper },
    setup() {
      const crop = ref<Rect>()
      return { args, crop }
    },
    template: `<div class="flex flex-col gap-3">
      <ImageCropper v-bind="args" v-model:crop="crop" />
      <p class="text-sm text-ink/65 tabular-nums" data-testid="crop">{{ crop ? crop.x + ', ' + crop.y + ' · ' + crop.width + ' × ' + crop.height : '' }}</p>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const { canvas, slider } = await ready(canvasElement)
    const out = canvas.getByTestId('crop')
    // The largest square in the middle of a 1200 × 1500 picture.
    await waitFor(() => expect(out).toHaveTextContent('0, 150 · 1200 × 1200'))

    // Zooming in by keyboard crops more tightly round the middle.
    slider.focus()
    await userEvent.keyboard('{End}')
    await expect(slider).toHaveAttribute('aria-valuenow', '400')
    await waitFor(() => expect(out).toHaveTextContent('450, 600 · 300 × 300'))

    // Arrows on the picture move it (and so the crop).
    const picture = canvas.getByRole('application', { name: 'Crop your profile picture' })
    picture.focus()
    await userEvent.keyboard('{ArrowRight}')
    await waitFor(() => expect(out).not.toHaveTextContent('450, 600'))

    // Starting again goes back to the whole picture.
    await userEvent.click(canvas.getByRole('button', { name: 'Start again' }))
    await waitFor(() => expect(out).toHaveTextContent('0, 150 · 1200 × 1200'))
    await expect(slider).toHaveAttribute('aria-valuenow', '100')
  },
}

/**
 * Dragging a corner inwards crops; the shape stays square and the opposite
 * corner stays put. (A test: it drags the bottom-right corner up and left.)
 */
export const DragToCrop: Story = {
  args: { src: portrait, aspect: 1, overlay: 'circle' },
  render: (args) => ({
    components: { ImageCropper },
    setup() {
      const crop = ref<Rect>()
      return { args, crop }
    },
    template: `<div class="flex flex-col gap-3">
      <ImageCropper v-bind="args" v-model:crop="crop" />
      <p class="text-sm text-ink/65 tabular-nums" data-testid="crop">{{ crop ? crop.width + ' × ' + crop.height : '' }}</p>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const { canvas } = await ready(canvasElement)
    const out = canvas.getByTestId('crop')
    await waitFor(() => expect(out).toHaveTextContent('1200 × 1200'))
    const frame = canvas.getByRole('application')
    const corner = canvasElement.querySelector<HTMLElement>('[data-handle="se"]')!
    const r = corner.getBoundingClientRect()
    const x = r.left + r.width / 2
    const y = r.top + r.height / 2
    await fireEvent.pointerDown(corner, { pointerId: 1, button: 0, clientX: x, clientY: y, pointerType: 'mouse' })
    await fireEvent.pointerMove(frame, { pointerId: 1, clientX: x - 80, clientY: y - 60, pointerType: 'mouse' })
    await fireEvent.pointerUp(frame, { pointerId: 1, clientX: x - 80, clientY: y - 60, pointerType: 'mouse' })
    await waitFor(() => expect(out).not.toHaveTextContent('1200 × 1200'))
    const [w, h] = out.textContent!.split(' × ').map(Number)
    await expect(w).toBe(h)
    await expect(w).toBeLessThan(1200)
  },
}

/** Free shape (no `aspect`): each edge moves on its own. */
export const FreeShape: Story = {
  args: { src: landscape },
}

/** A wide shape, e.g. a banner: `aspect` 16 / 9. The frame takes the same shape. */
export const Wide: Story = {
  args: { src: landscape, aspect: 16 / 9 },
}

/**
 * Getting the cropped picture: `toBlob()` on the component gives a file to
 * upload (here JPEG, no bigger than 512 pixels), and `getCanvas()` a canvas.
 * Press "Use this picture" to see it as an Avatar.
 */
export const Result: Story = {
  args: { src: portrait, aspect: 1, overlay: 'circle' },
  render: (args) => ({
    components: { ImageCropper, Avatar, Button },
    setup() {
      const cropper = ref<InstanceType<typeof ImageCropper>>()
      const result = ref<string>()
      const bytes = ref<number>()
      async function use() {
        const blob = await cropper.value!.toBlob({ type: 'image/jpeg', quality: 0.9, maxSize: 512 })
        if (result.value) URL.revokeObjectURL(result.value)
        result.value = URL.createObjectURL(blob)
        bytes.value = blob.size
      }
      onUnmounted(() => result.value && URL.revokeObjectURL(result.value))
      return { args, cropper, result, bytes, use }
    },
    template: `<div class="flex flex-col gap-4">
      <ImageCropper ref="cropper" v-bind="args" />
      <div class="flex items-center gap-4">
        <Button variant="primary" @click="use">Use this picture</Button>
        <Avatar v-if="result" :user="{ name: 'Sam Taylor', avatar: result }" size="xl" />
        <span v-if="bytes" class="text-sm text-ink/65" data-testid="bytes">{{ Math.round(bytes / 1024) }} KB</span>
      </div>
    </div>`,
  }),
  play: async ({ canvasElement }) => {
    const { canvas } = await ready(canvasElement)
    await userEvent.click(canvas.getByRole('button', { name: 'Use this picture' }))
    await waitFor(() => expect(canvas.getByTestId('bytes')).toBeVisible())
  },
}

/** The picture couldn't be loaded. */
export const Failed: Story = {
  args: { src: 'missing-picture.png' },
  play: async ({ canvasElement }) => {
    await waitFor(() => expect(within(canvasElement).getByRole('alert')).toHaveTextContent("Couldn't load this picture"))
  },
}
