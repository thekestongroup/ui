import type { Meta, StoryObj } from "@storybook/vue3-vite";
import ThemeSwitcher from "./ThemeSwitcher.vue";

const meta = {
  title: "Components/Form/ThemeSwitcher",
  component: ThemeSwitcher,
  tags: ["autodocs"],
  args: { hideLabel: false, disabled: false },
  decorators: [() => ({ template: '<div class="max-w-80"><story /></div>' })],
} satisfies Meta<typeof ThemeSwitcher>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Light, Dark or Match device. The page changes as soon as one is chosen, and
 * the choice is remembered in this browser. (Storybook's Theme toolbar sets
 * it again when you change story.)
 */
export const Default: Story = {};

export const HiddenLabel: Story = { args: { hideLabel: true } };
