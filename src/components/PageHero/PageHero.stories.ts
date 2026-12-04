import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { ArrowRight } from "@lucide/vue";
import Badge from "../Badge/Badge.vue";
import Button from "../Button/Button.vue";
import Card from "../Card/Card.vue";
import StatTile from "../StatTile/StatTile.vue";
import PageHero from "./PageHero.vue";

const meta = {
  title: "Components/Layout/PageHero",
  component: PageHero,
  tags: ["autodocs"],
  parameters: { layout: "fullscreen" },
  argTypes: {
    orientation: { options: ["vertical", "horizontal"], control: { type: "inline-radio" } },
    background: { options: ["none", "surface", "muted"], control: { type: "inline-radio" } },
  },
  args: {
    headline: "Keston Admin",
    title: "Run your school's accounts in one place",
    description: "Add staff and students, give them the apps they need, and keep every account safe, from one screen.",
    orientation: "vertical",
    background: "none",
  },
  render: (args) => ({
    components: { PageHero, Button, Badge, ArrowRight },
    setup: () => ({ args }),
    template: `
      <PageHero v-bind="args">
        <template #actions>
          <Button size="lg" variant="primary">Get started</Button>
          <Button size="lg" variant="ghost">See how it works <template #trailing><ArrowRight /></template></Button>
        </template>
      </PageHero>`,
  }),
} satisfies Meta<typeof PageHero>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Playground: use the controls below. Centred text and two actions, the main one primary. */
export const Default: Story = {};

/** Text on the left, a picture on the right (stacked on narrow screens). */
export const WithPicture: Story = {
  args: { orientation: "horizontal", background: "surface" },
  render: (args) => ({
    components: { PageHero, Button, Card, StatTile, Badge },
    setup: () => ({ args }),
    template: `
      <PageHero v-bind="args">
        <template #headline><Badge color="primary">New: sign-in rules</Badge></template>
        <template #actions>
          <Button size="lg" variant="primary">Get started</Button>
          <Button size="lg">Talk to us</Button>
        </template>
        <!-- Stand-in for a screenshot: a real page would use an <img> with rounded-lg and a border. -->
        <Card>
          <div class="grid grid-cols-2 gap-4">
            <StatTile label="Users" value="1,284" />
            <StatTile label="Signed in this week" value="1,102" />
            <StatTile label="Apps" value="12" />
            <StatTile label="Needs attention" value="3" />
          </div>
        </Card>
      </PageHero>`,
  }),
};
