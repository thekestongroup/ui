import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { userEvent, within } from "storybook/test";
import AppLauncher from "./AppLauncher.vue";

const meta = {
  title: "Components/Navigation/AppLauncher",
  component: AppLauncher,
  tags: ["autodocs"],
  decorators: [() => ({ template: '<div class="flex min-h-96 justify-end p-4"><story /></div>' })],
} satisfies Meta<typeof AppLauncher>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** Open, with the app you are in marked. */
export const Open: Story = {
  args: { current: "admin" },
  play: async ({ canvasElement }) => {
    await userEvent.click(within(canvasElement).getByRole("button", { name: "Keston apps" }));
  },
};

export const CustomApps: Story = {
  args: {
    apps: [
      { id: "a", label: "Rota", href: "#a" },
      { id: "b", label: "Reports", href: "#b" },
    ],
  },
};

import adminMark from "./icons/admin.svg";
import adminTile from "./icons/admin-tile.svg";
import designMark from "./icons/design.svg";
import designTile from "./icons/design-tile.svg";
import idMark from "./icons/id.svg";
import idTile from "./icons/id-tile.svg";
import kestonMark from "./icons/keston.svg";
import kestonTile from "./icons/keston-tile.svg";
import utilitiesTile from "./icons/utilities-tile.svg";

const rows = [
  { label: "App icons (the launcher)", images: [idTile, adminTile, kestonTile, utilitiesTile, designTile] },
  { label: "Marks (headers and sign-in, beside the app's name)", images: [idMark, adminMark, kestonMark, designMark] },
];

/**
 * The Keston apps' icons, on light and on dark: the app-icon tiles the
 * launcher uses, and the plain marks the apps use beside their names.
 */
export const AppIcons: Story = {
  decorators: [],
  parameters: { layout: "fullscreen" },
  render: () => ({
    setup: () => ({ rows }),
    template: `
      <div class="flex flex-col gap-4 p-4">
        <div v-for="row in rows" :key="row.label" class="flex flex-col gap-2">
          <p class="text-sm font-bold">{{ row.label }}</p>
          <div v-for="mode in ['light', 'dark']" :key="mode"
            :class="['flex flex-wrap items-end gap-4 rounded-lg p-5', mode === 'light' ? 'bg-white' : 'bg-[#262626]']">
            <img v-for="(src, i) in row.images" :key="'s' + i" :src="src" alt="" class="size-5" />
            <img v-for="(src, i) in row.images" :key="'l' + i" :src="src" alt="" class="size-12" />
          </div>
        </div>
      </div>`,
  }),
};
