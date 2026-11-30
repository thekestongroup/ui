import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import FileUpload from './FileUpload.vue'

const meta = {
  title: 'Components/Form/FileUpload',
  component: FileUpload,
  tags: ['autodocs'],
  args: { drop: false, multiple: false, disabled: false, accept: undefined },
} satisfies Meta<typeof FileUpload>

export default meta
type Story = StoryObj<typeof meta>

/** Just the button, e.g. "Upload a photo" beside an avatar. */
export const Default: Story = {}

/** With a drop area: drag files onto it, or press the button. */
export const Drop: Story = {
  args: { drop: true },
  render: (args) => ({
    components: { FileUpload },
    setup: () => ({ args, names: ref<string[]>([]) }),
    template: `
      <div class="max-w-xl">
        <FileUpload v-bind="args" @select="names = $event.map(f => f.name)">
          <p v-if="names.length" class="text-sm font-bold">{{ names.join(', ') }}</p>
        </FileUpload>
      </div>`,
  }),
}

/** Several files, of one type. Dropped files of other types are ignored, as in the picker. */
export const MultiplePdfs: Story = { args: { drop: true, multiple: true, accept: 'application/pdf,.pdf' } }

export const CustomLabel: Story = { args: { label: 'Import a CSV', accept: '.csv,text/csv' } }

export const Disabled: Story = { args: { drop: true, disabled: true } }
