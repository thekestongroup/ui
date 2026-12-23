import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { List, LayoutGrid, Monitor, Moon, Sun } from "@lucide/vue";
import { expect } from "storybook/test";
import { ref } from "vue";
import SegmentedControl from "./SegmentedControl.vue";

const meta = {
  title: "Components/Form/SegmentedControl",
  component: SegmentedControl,
  tags: ["autodocs"],
  parameters: { layout: "padded" },
  args: {
    label: "Appearance",
    options: [
      { label: "Light", value: "light", icon: Sun },
      { label: "Dark", value: "dark", icon: Moon },
      { label: "System", value: "system", icon: Monitor },
    ],
  },
  render: (args) => ({
    components: { SegmentedControl },
    setup: () => ({ args, value: ref(args.options[0]?.value) }),
    template: `<SegmentedControl v-bind="args" v-model="value" />`,
  }),
} satisfies Meta<typeof SegmentedControl>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Light, Dark or System, with icons. Arrow keys move the choice. */
export const Default: Story = {};

/** Small, with the label for screen readers only: for a footer or toolbar. */
export const Small: Story = { args: { size: "sm", hideLabel: true } };

/** Icons only: each label is the option's accessible name and its tooltip. */
export const IconOnly: Story = {
  args: {
    label: "View",
    iconOnly: true,
    options: [
      { label: "List", value: "list", icon: List },
      { label: "Grid", value: "grid", icon: LayoutGrid },
    ],
  },
};

/** Without icons, one option turned off. */
export const Plain: Story = {
  args: {
    label: "Period",
    options: [
      { label: "Day", value: "day" },
      { label: "Week", value: "week" },
      { label: "Term", value: "term", disabled: true },
    ],
  },
};

/** In a form, choosing an option only chooses it: the form isn't sent. */
export const InAForm: Story = {
  render: (args) => ({
    components: { SegmentedControl },
    setup: () => ({ args, value: ref("light"), sent: ref(false) }),
    template: `
      <form @submit.prevent="sent = true">
        <SegmentedControl v-bind="args" v-model="value" />
        <p class="mt-2 text-sm text-ink/65">{{ sent ? "Sent" : "Not sent" }}</p>
      </form>`,
  }),
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("radio", { name: "Dark" }));
    await expect(canvas.getByRole("radio", { name: "Dark" })).toBeChecked();
    await expect(canvas.getByText("Not sent")).toBeVisible();
  },
};
