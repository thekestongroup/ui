import type { Meta, StoryObj } from '@storybook/vue3-vite'
import Prose from './Prose.vue'

const meta = {
  title: 'Components/Element/Prose',
  component: Prose,
  tags: ['autodocs'],
  args: { size: 'base' },
  render: (args) => ({
    components: { Prose },
    setup: () => ({ args }),
    template: `
      <Prose v-bind="args">
        <h1>Privacy policy</h1>
        <p>This policy explains what personal information The Keston Group collects when you use our apps, why, and your rights. Read the <a href="#terms">terms</a> too.</p>
        <h2>What we collect</h2>
        <p>We collect only what we need to run the service:</p>
        <ul>
          <li>Your name and work email, from your organisation.</li>
          <li>When and where you sign in, to keep your account secure.</li>
          <li>Settings you ask us to remember.</li>
        </ul>
        <h3>How long we keep it</h3>
        <p>Sign-in records are kept for <strong>12 months</strong>, then deleted. Run <code>pnpm tokens</code> to see a code sample.</p>
        <blockquote>We never sell your information or use it for advertising.</blockquote>
        <h2>Your rights</h2>
        <ol>
          <li>See the information we hold about you.</li>
          <li>Ask us to correct or delete it.</li>
        </ol>
        <table>
          <thead><tr><th>Data</th><th>Kept for</th></tr></thead>
          <tbody><tr><td>Sign-ins</td><td>12 months</td></tr><tr><td>Audit logs</td><td>7 years</td></tr></tbody>
        </table>
        <p><small>Last updated 30 November 2026.</small></p>
      </Prose>`,
  }),
} satisfies Meta<typeof Prose>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Smaller, for help text in a panel or card. */
export const Small: Story = { args: { size: 'sm' } }
