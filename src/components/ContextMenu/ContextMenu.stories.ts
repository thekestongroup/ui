import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { fireEvent, waitFor, within } from "storybook/test";
import { Copy, Link2, Pencil, Smile, Trash2 } from "@lucide/vue";
import { ref } from "vue";
import Card from "../Card/Card.vue";
import EmojiPicker from "../EmojiPicker/EmojiPicker.vue";
import ContextMenu from "./ContextMenu.vue";

const meta = {
  title: "Components/Overlay/ContextMenu",
  component: ContextMenu,
  tags: ["autodocs"],
  parameters: { layout: "centered" },
  args: {
    items: [
      { label: "Edit", icon: Pencil, onSelect: () => {} },
      { label: "Copy text", icon: Copy, onSelect: () => {} },
      { label: "Copy link", icon: Link2, onSelect: () => {} },
      { label: "Delete", icon: Trash2, danger: true, onSelect: () => {} },
    ],
  },
  render: (args) => ({
    components: { ContextMenu, Card },
    setup: () => ({ args }),
    template: `
      <ContextMenu v-bind="args">
        <Card class="w-80"><p class="text-sm">Right-click this card (or focus it and press Shift+F10).</p></Card>
      </ContextMenu>`,
  }),
} satisfies Meta<typeof ContextMenu>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Opens it where a right-click would. */
async function rightClick(canvasElement: HTMLElement) {
  const card = within(canvasElement).getByText(/Right-click/);
  await fireEvent.contextMenu(card, { clientX: 40, clientY: 40 });
  await waitFor(() => within(document.body).getByRole("menu"));
}

/** Right-click the card. Delete is red, after a line of its own. */
export const Default: Story = {};

/** Open, as after a right-click. */
export const Open: Story = { play: ({ canvasElement }) => rightClick(canvasElement) };

/**
 * A message, like Discord: your most-used reactions in a row at the top, a
 * smiley for any other emoji (the full picker, in the menu's place), then
 * the message's actions.
 */
export const Message: Story = {
  render: (args) => ({
    components: { ContextMenu, Card, EmojiPicker },
    setup() {
      const picked = ref("");
      const react = (e: string) => (picked.value = e);
      const quick = ["👍", "😂", "❤️", "🔥", "😮"].map((e) => ({ label: `React with ${e}`, emoji: e, onSelect: () => react(e) }));
      quick.push({ label: "Other emoji", icon: Smile, opensPanel: true } as never);
      return { args, quick, picked, react };
    },
    template: `
      <ContextMenu v-bind="args" :quick="quick" quick-label="Add a reaction">
        <Card class="w-80"><p class="text-sm">Right-click this message. {{ picked && 'Reacted with ' + picked }}</p></Card>
        <template #panel="{ close }">
          <EmojiPicker @pick="(e) => (react(e), close())" />
        </template>
      </ContextMenu>`,
  }),
  play: ({ canvasElement }) => rightClick(canvasElement),
};
