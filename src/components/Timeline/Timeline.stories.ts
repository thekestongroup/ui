import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { CircleCheck, KeyRound, LogIn, Search, ShieldAlert, TriangleAlert, UserPlus } from "@lucide/vue";
import Card from "../Card/Card.vue";
import Timeline from "./Timeline.vue";

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);

const meta = {
  title: "Components/Data/Timeline",
  component: Timeline,
  tags: ["autodocs"],
  argTypes: { size: { options: ["sm", "md"], control: { type: "inline-radio" } } },
  args: {
    size: "md",
    items: [
      { title: "Signed in", description: "Chrome on a Mac, London", date: ago(12), icon: LogIn },
      { title: "Added a passkey", description: "“MacBook Air”", date: ago(60 * 3), icon: KeyRound, color: "green" },
      { title: "Password reset by an admin", description: "By Sam Patel", date: ago(60 * 26), icon: ShieldAlert, color: "yellow" },
      { title: "Account created", description: "Added by Sam Patel, from a spreadsheet", date: ago(60 * 24 * 40), icon: UserPlus },
    ],
  },
  render: (args) => ({
    components: { Timeline, Card },
    setup: () => ({ args }),
    template: `<Card title="Account history"><Timeline v-bind="args" /></Card>`,
  }),
} satisfies Meta<typeof Timeline>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Playground: an account's history, newest first, with icons and relative times (hover them for the date). */
export const Default: Story = {};

/** Dots instead of icons, coloured by meaning, and times as text: an incident's updates on a status page. */
export const Incident: Story = {
  args: {
    items: [
      { title: "Resolved", description: "Signing in works again for everyone.", date: "14:52", color: "green" },
      { title: "Monitoring", description: "A fix is in place. We're watching it.", date: "14:20", color: "blue" },
      { title: "Identified", description: "A certificate expired on one of our sign-in servers.", date: "13:41", color: "yellow" },
      { title: "Investigating", description: "Some people can't sign in to Keston apps.", date: "13:05", color: "red" },
    ],
  },
  render: (args) => ({
    components: { Timeline, Card },
    setup: () => ({ args }),
    template: `<Card title="Sign-in problems" description="3 December 2026"><Timeline v-bind="args" /></Card>`,
  }),
};

/** Small, for a panel beside others: a process people follow from the start, oldest first. */
export const Small: Story = {
  args: {
    size: "sm",
    items: [
      { title: "Application sent", date: "2 Sep", icon: CircleCheck, color: "green" },
      { title: "Reviewed", date: "9 Sep", icon: Search, color: "green" },
      { title: "Missing a document", description: "Proof of address", date: "10 Sep", icon: TriangleAlert, color: "yellow" },
      { title: "Decision", description: "Within 2 weeks of having everything" },
    ],
  },
  render: (args) => ({
    components: { Timeline, Card },
    setup: () => ({ args }),
    template: `<div class="max-w-sm"><Card padding="sm" title="Progress"><Timeline v-bind="args" /></Card></div>`,
  }),
};
