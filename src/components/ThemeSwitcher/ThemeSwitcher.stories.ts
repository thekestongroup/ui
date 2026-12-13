import type { Meta, StoryObj } from "@storybook/vue3-vite";
import ThemeSwitcher from "./ThemeSwitcher.vue";

const meta = {
  title: "Components/Form/ThemeSwitcher",
  component: ThemeSwitcher,
  tags: ["autodocs"],
  args: { hideLabel: false, disabled: false },
  decorators: [() => ({ template: '<div class="max-w-lg"><story /></div>' })],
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

/** Light / Dark / System side by side, with labels. */
export const Segmented: Story = { args: { appearance: "segmented", hideLabel: true } };

/**
 * Only the icons, each named in a tooltip on hover or keyboard focus (and
 * for screen readers): the smallest, as in the Footer.
 */
export const Icons: Story = { args: { appearance: "icons", hideLabel: true } };

/** Mode toggle paired with full colour theme preview cards. */
export const WithPalettes: Story = {
  args: { appearance: "segmented", hideLabel: true, showPalettes: true, paletteLayout: "cards" },
};

/** Compact swatch row used inside narrow menus like Header. */
export const CompactSwatches: Story = {
  args: { appearance: "icons", hideLabel: true, showPalettes: true, paletteLayout: "swatches" },
};
