import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { KeyRound, ShieldCheck, Users } from "@lucide/vue";
import Badge from "../Badge/Badge.vue";
import Button from "../Button/Button.vue";
import Card from "../Card/Card.vue";
import EmptyState from "../EmptyState/EmptyState.vue";
import PageSection from "./PageSection.vue";

const meta = {
  title: "Components/Layout/PageSection",
  component: PageSection,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  argTypes: {
    width: { options: ["full", "wide", "narrow"], control: { type: "inline-radio" } },
    padding: { options: ["none", "sm", "md", "lg"], control: { type: "inline-radio" } },
    align: { options: ["start", "center"], control: { type: "inline-radio" } },
    background: { options: ["none", "surface", "muted"], control: { type: "inline-radio" } },
    headingLevel: { options: [2, 3, 4], control: { type: "inline-radio" } },
  },
  args: {
    headline: "Security",
    title: "Everything your school needs to keep accounts safe",
    description: "Passkeys, sign-in rules and alerts, set up once for every Keston app.",
    width: "wide",
    padding: "md",
    align: "start",
    background: "none",
  },
  render: (args) => ({
    components: { PageSection, Card, Button },
    setup: () => ({ args, cards: [
      { icon: KeyRound, title: "Passkeys", text: "Sign in with a fingerprint, face or security key." },
      { icon: ShieldCheck, title: "Sign-in rules", text: "Ask for a second step where it matters." },
      { icon: Users, title: "Guests", text: "Let people from other schools in, on your terms." },
    ] }),
    template: `
      <PageSection v-bind="args">
        <template #actions><Button>See all features</Button></template>
        <div class="grid gap-6 sm:grid-cols-3">
          <Card v-for="c in cards" :key="c.title">
            <component :is="c.icon" class="size-6 text-accent-fg" aria-hidden="true" />
            <div class="flex flex-col gap-1">
              <h3 class="font-bold">{{ c.title }}</h3>
              <p class="text-sm text-ink/65">{{ c.text }}</p>
            </div>
          </Card>
        </div>
      </PageSection>`,
  }),
} satisfies Meta<typeof PageSection>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Playground: use the controls below. A heading with an action, and cards under it. */
export const Default: Story = {};

/** Centred, with a band of its own: for marketing pages. */
export const Centred: Story = {
  args: { align: "center", padding: "lg", background: "muted" },
};

/** No heading: a band round something that has its own, e.g. an EmptyState that fills the page. */
export const Empty: Story = {
  args: { title: undefined, description: undefined, headline: undefined, width: "narrow" },
  render: (args) => ({
    components: { PageSection, EmptyState, Button, Card },
    setup: () => ({ args, Users }),
    template: `
      <PageSection v-bind="args">
        <Card>
          <EmptyState :icon="Users" :heading-level="2" title="No groups yet" description="Groups let you give apps and licences to many people at once.">
            <template #actions><Button variant="primary">New group</Button></template>
          </EmptyState>
        </Card>
      </PageSection>`,
  }),
};

/** The three widths, one under the other: full for tables, wide for most pages, narrow for forms and reading. */
export const Widths: Story = {
  render: () => ({
    components: { PageSection, Card, Badge },
    template: `
      <div>
        <PageSection v-for="w in ['full', 'wide', 'narrow']" :key="w" :width="w" padding="sm" :title="w" :heading-level="3">
          <Card><p class="text-sm text-ink/65">Content in a <b>{{ w }}</b> section.</p></Card>
        </PageSection>
      </div>`,
  }),
};
