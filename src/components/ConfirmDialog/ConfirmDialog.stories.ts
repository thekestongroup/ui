import type { Meta, StoryObj } from '@storybook/vue3-vite'
import { ref } from 'vue'
import { Trash2 } from '@lucide/vue'
import ConfirmDialog from './ConfirmDialog.vue'
import Button from '../Button/Button.vue'
import Link from '../Link/Link.vue'
import type { ButtonStatus } from '../Button/Button.vue'

const meta = {
  title: 'Components/Overlay/ConfirmDialog',
  component: ConfirmDialog,
  tags: ['autodocs'],
  args: {
    title: 'Delete 3 applications?',
    description: "They're removed for everyone at the school. This can't be undone.",
    confirmLabel: 'Delete applications',
    danger: true,
  },
  render: (args) => ({
    components: { ConfirmDialog, Button },
    setup() {
      const open = ref(false)
      const status = ref<ButtonStatus>('idle')
      // Pretend to delete for a second, then close.
      function confirm() {
        status.value = 'loading'
        setTimeout(() => {
          status.value = 'idle'
          open.value = false
        }, 1000)
      }
      return { args, open, status, confirm, Trash2 }
    },
    template: `
      <ConfirmDialog v-bind="args" v-model:open="open" :status="status" loading-text="Deleting…" @confirm="confirm">
        <Button variant="danger"><template #leading><component :is="Trash2" /></template>Delete</Button>
      </ConfirmDialog>`,
  }),
} satisfies Meta<typeof ConfirmDialog>

export default meta
type Story = StoryObj<typeof meta>

/** Something that can't be undone: a danger action, focus starting on Cancel. */
export const Default: Story = {}

/** Not destructive, e.g. leaving an organisation you can rejoin: a primary action. */
export const NotDangerous: Story = {
  args: {
    title: 'Leave Keston Prep?',
    description: "You'll lose access to its apps. An admin there can invite you again.",
    confirmLabel: 'Leave',
    danger: false,
  },
}

/** A quiet way out under the buttons (the `footer` slot), e.g. "No, don't ask me again". */
export const WithFooter: Story = {
  args: {
    title: 'Don’t miss out',
    description: 'Turn on notifications to stay connected. We’ll let you know when friends message you or mention you.',
    confirmLabel: 'Turn on notifications',
    cancelLabel: 'Not now',
    danger: false,
  },
  render: (args) => ({
    components: { ConfirmDialog, Button, Link },
    setup() {
      const open = ref(false)
      return { args, open }
    },
    template: `
      <ConfirmDialog v-bind="args" v-model:open="open" @confirm="open = false">
        <Button>Ask about notifications</Button>
        <template #footer><Link as="button" @click="open = false">No, don’t ask me again</Link></template>
      </ConfirmDialog>`,
  }),
}
