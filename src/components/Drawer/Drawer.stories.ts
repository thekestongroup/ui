import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { ref } from "vue";
import Button from "../Button/Button.vue";
import EmojiPicker from "../EmojiPicker/EmojiPicker.vue";
import InputRichText from "../InputRichText/InputRichText.vue";
import Tabs from "../Tabs/Tabs.vue";
import Drawer from "./Drawer.vue";

const meta = {
  title: "Components/Overlay/Drawer",
  component: Drawer,
  tags: ["autodocs"],
  args: { title: "Share", modal: true, dismissible: true, showTitle: true, open: true },
  render: (args) => ({
    components: { Drawer, Button },
    setup() {
      const open = ref(args.open);
      return { args, open };
    },
    template: `
      <Button @click="open = true">Open drawer</Button>
      <Drawer v-bind="args" v-model:open="open">
        <p class="text-sm text-ink/65">Drag the handle up for the full height of the screen, or tap it. Drag it down to close.</p>
      </Drawer>`,
  }),
} satisfies Meta<typeof Drawer>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Modal: the page behind is dimmed. Drag or tap the handle to switch heights. */
export const Default: Story = {};

/** At the full height of the screen. */
export const Expanded: Story = {
  render: (args) => ({
    components: { Drawer },
    setup: () => ({ args, open: ref(true), expanded: ref(true) }),
    template: `
      <Drawer v-bind="args" v-model:open="open" v-model:expanded="expanded">
        <p class="text-sm text-ink/65">Tap the handle to go back to the lower height.</p>
      </Drawer>`,
  }),
};

/**
 * Not modal: emoji in place of a phone's keyboard, like a chat app. The
 * message box above stays usable (a space as tall as the drawer keeps it in
 * view), focus isn't kept inside, and only Escape closes it.
 */
export const KeyboardPanel: Story = {
  args: { title: "Emoji", modal: false, showTitle: false },
  globals: { viewport: { value: "mobile1" } },
  render: (args) => ({
    components: { Drawer, EmojiPicker, InputRichText, Button, Tabs },
    setup() {
      const open = ref(true);
      const text = ref("Hello 👋");
      const box = ref<InstanceType<typeof InputRichText>>();
      function add(e: string) {
        const s = box.value?.selection() ?? { start: text.value.length, end: text.value.length };
        box.value?.replace(s.start, s.end, e);
      }
      const tab = ref("emoji");
      const tabs = [{ value: "emoji", label: "Emoji" }, { value: "gifs", label: "GIFs" }, { value: "stickers", label: "Stickers" }];
      return { args, open, text, box, add, tab, tabs };
    },
    template: `
      <div class="flex h-[calc(100dvh-2rem)] flex-col justify-end gap-2">
        <InputRichText ref="box" v-model="text" plain label="Message" hide-label placeholder="Message Jo" />
        <Button class="self-start" @click="open = !open">{{ open ? 'Keyboard' : 'Emoji' }}</Button>
        <div v-if="open" class="h-[min(50dvh,26rem)] shrink-0" aria-hidden="true" />
      </div>
      <Drawer v-bind="args" v-model:open="open">
        <Tabs v-model="tab" :tabs="tabs" label="Emoji, GIFs and stickers" block :ui="{ content: 'flex min-h-0 flex-1 flex-col' }" class="min-h-0 flex-1 gap-3">
          <template #emoji><EmojiPicker nav="bottom" backspace flush class="h-auto min-h-0 w-full max-w-none flex-1" @pick="add" /></template>
          <template #gifs><p class="text-sm text-ink/65">GIFs here.</p></template>
          <template #stickers><p class="text-sm text-ink/65">Stickers here.</p></template>
        </Tabs>
      </Drawer>`,
  }),
};
