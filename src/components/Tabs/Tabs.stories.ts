import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { AppWindow, UserRound } from "@lucide/vue";
import { ref } from "vue";
import Card from "../Card/Card.vue";
import Tabs from "./Tabs.vue";

const meta = {
  title: "Components/Navigation/Tabs",
  component: Tabs,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    label: "User details",
    tabs: [
      { value: "account", label: "Account", icon: UserRound },
      { value: "licences", label: "Licences & Apps", icon: AppWindow },
    ],
  },
  render: (args) => ({
    components: { Tabs, Card },
    setup: () => ({ args, tab: ref("account") }),
    template: `
      <Tabs v-bind="args" v-model="tab">
        <template #account><Card title="Profile">Name, email, password and MFA.</Card></template>
        <template #licences><Card title="Licences">Keston Work, and which apps they have.</Card></template>
      </Tabs>`,
  }),
} satisfies Meta<typeof Tabs>;

export default meta;
type Story = StoryObj<typeof meta>;

/** A user's page: Account, and Licences & Apps. Arrow keys move between tabs. */
export const Default: Story = {};

/** Without icons, with more tabs, one turned off. Narrow the preview to see the list scroll. */
export const Plain: Story = {
  args: {
    label: "Organisation",
    tabs: [
      { value: "account", label: "Overview" },
      { value: "licences", label: "Users" },
      { value: "groups", label: "Groups" },
      { value: "billing", label: "Billing", disabled: true },
    ],
  },
};

/**
 * `block`: the tabs share the width, in a narrow panel of a set height, e.g.
 * Emoji | GIFs | Stickers over an emoji picker. The content fills the rest
 * (`ui.content`), a small gap above it (`class`).
 */
export const InPanel: Story = {
  args: {
    label: "Emoji, GIFs and stickers",
    block: true,
    class: "h-[28rem] w-[23rem] gap-3",
    ui: { content: "min-h-0 flex-1" },
    tabs: [
      { value: "emoji", label: "Emoji" },
      { value: "gifs", label: "GIFs" },
      { value: "stickers", label: "Stickers" },
    ],
  },
  render: (args) => ({
    components: { Tabs, Card },
    setup: () => ({ args, tab: ref("emoji") }),
    template: `
      <Card padding="sm" class="w-fit">
        <Tabs v-bind="args" v-model="tab">
          <template #emoji><p class="text-sm text-ink/65">An EmojiPicker here.</p></template>
          <template #gifs><p class="text-sm text-ink/65">GIFs here.</p></template>
          <template #stickers><p class="text-sm text-ink/65">Stickers here.</p></template>
        </Tabs>
      </Card>`,
  }),
};

/**
 * A feed's tabs: in the middle, each the width of its label (`centered`),
 * and on a phone the line runs to the screen's edges past the page's
 * padding (`bleed`), e.g. "For you" and "Following".
 */
export const Centered: Story = {
  args: {
    label: "Which posts",
    centered: true,
    bleed: true,
    class: "p-4",
    tabs: [
      { value: "all", label: "For you" },
      { value: "following", label: "Following" },
    ],
  },
};
