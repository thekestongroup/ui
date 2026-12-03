import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { List, LayoutGrid, Monitor, Moon, Sun } from "@lucide/vue";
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
