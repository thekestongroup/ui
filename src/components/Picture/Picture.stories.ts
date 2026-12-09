import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { ref } from "vue";
import Button from "../Button/Button.vue";
import Picture from "./Picture.vue";

// A ThumbHash of a photo of a coastline: blue sea, a red-brown hillside.
const coastline = "3AcKLwqMeXh/h3dneHh4h3h2VweJhJAI";

// A stand-in for the photo (so the stories need nothing from the internet).
const photo =
  "data:image/svg+xml," +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 356 356">
    <defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fb3c9"/><stop offset="1" stop-color="#3f6f8a"/></linearGradient></defs>
    <rect width="356" height="356" fill="url(#s)"/>
    <path d="M0 300 C80 260 140 220 356 150 L356 356 L0 356 Z" fill="#9a4a2c"/>
    <path d="M160 330 C220 280 280 230 356 210 L356 356 L140 356 Z" fill="#6b7a4a"/>
  </svg>`);

const meta = {
  title: "Components/Element/Picture",
  component: Picture,
  tags: ["autodocs"],
  args: { src: photo, alt: "A coastline", width: 356, height: 356, placeholder: coastline, class: "w-64 rounded-lg" },
} satisfies Meta<typeof Picture>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Loaded: the picture, the blur faded away. */
export const Default: Story = {};

/** Held back (no `src`): the blurry version, with a button over it to load it. */
export const HeldBack: Story = {
  args: { src: undefined, alt: "" },
  render: (args) => ({
    components: { Picture, Button },
    setup: () => ({ args }),
    template: `<Picture v-bind="args"><Button size="sm">Show picture</Button></Picture>`,
  }),
};

/** Press "Load" to watch the blur fade away as it arrives (after a second, as on a slow connection). */
export const Loading: Story = {
  render: (args) => ({
    components: { Picture, Button },
    setup: () => {
      const src = ref<string>();
      const load = () => {
        src.value = undefined;
        setTimeout(() => (src.value = `${photo}#${Date.now()}`), 1000);
      };
      return { args, src, load };
    },
    template: `<div class="flex flex-col items-start gap-3">
      <Picture v-bind="args" :src="src" />
      <Button size="sm" @click="load">Load</Button>
    </div>`,
  }),
};

/** No ThumbHash: a plain muted space, at the picture's shape. */
export const NoPlaceholder: Story = { args: { src: undefined, placeholder: undefined, alt: "" } };
