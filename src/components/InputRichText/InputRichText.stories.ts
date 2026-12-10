import type { Meta, StoryObj } from "@storybook/vue3-vite";
import { ref, watch } from "vue";
import { waitFor } from "storybook/test";
import InputRichText, { type InputRichTextProps } from "./InputRichText.vue";

const meta = {
  title: "Components/Form/InputRichText",
  component: InputRichText,
  tags: ["autodocs"],
  argTypes: {
    helperPlacement: { options: ["below", "icon"], control: { type: "inline-radio" } },
    status: { options: [undefined, "error", "success", "loading"], control: { type: "inline-radio" } },
  },
  args: {
    label: "Notes",
    placeholder: "Add a note…",
    helper: "",
    helperPlacement: "below",
    disabled: false,
  },
  decorators: [() => ({ template: '<div class="max-w-120"><story /></div>' })],
  render: (args) => ({
    components: { InputRichText },
    setup: () => ({ args, value: ref("") }),
    template: `
      <InputRichText v-bind="args" v-model="value" />
      <pre class="mt-4 text-xs whitespace-pre-wrap text-ink/65">{{ value || '(empty)' }}</pre>`,
  }),
} satisfies Meta<typeof InputRichText>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Playground. Select text and press **B**, *I* or U, or use ⌘B / ⌘I / ⌘U
 * (Ctrl on Windows). The HTML it produces shows underneath.
 */
export const Default: Story = {};

export const WithText: Story = {
  args: { label: "Notes on Ada Okafor" },
  render: (args) => ({
    components: { InputRichText },
    setup: () => ({
      args,
      value: ref(
        "<p>Settled in well. <strong>Allergic to nuts</strong>: kitchen told on 2 September.</p><p>Mum prefers calls after 3pm; <em>not</em> on Fridays. <u>Check the medical form is signed</u> before the trip.</p>",
      ),
    }),
    template: '<InputRichText v-bind="args" v-model="value" />',
  }),
};

export const HelperBehindIcon: Story = {
  args: { helper: "Seen by staff only, not by parents.", helperPlacement: "icon" },
};

/** Long notes grow the field to 15 lines, then it scrolls. */
export const LongNotes: Story = {
  render: (args) => ({
    components: { InputRichText },
    setup: () => ({
      args,
      value: ref(
        Array.from({ length: 12 }, (_, i) => `<p>Week ${i + 1}: attended every session, homework handed in.</p>`).join(""),
      ),
    }),
    template: '<InputRichText v-bind="args" v-model="value" />',
  }),
};

/**
 * Saving as you type: "Saving…" while the note saves (faked here with a
 * delay after typing pauses), then "Saved".
 */
export const AutoSave: Story = {
  render: (args) => ({
    components: { InputRichText },
    setup() {
      const value = ref("");
      const status = ref<InputRichTextProps["status"]>();
      const statusText = ref<string>();
      let timer: ReturnType<typeof setTimeout> | undefined;
      watch(value, () => {
        clearTimeout(timer);
        status.value = "loading";
        statusText.value = "Saving…";
        timer = setTimeout(() => {
          status.value = "success";
          statusText.value = "Saved";
        }, 1000);
      });
      return { args, value, status, statusText };
    },
    template: '<InputRichText v-bind="args" v-model="value" :status="status" :status-text="statusText" />',
  }),
};

export const WithErrorText: Story = { args: { errorText: "Add a note before saving" } };

export const Disabled: Story = { args: { disabled: true } };

/**
 * With a link: Link (or Ctrl/⌘+K) opens a panel for the address. Only
 * https://, mailto: and tel: are accepted; https:// addresses typed or pasted
 * become links by themselves. Put the cursor in the link to change or remove it.
 */
export const WithLink: Story = {
  args: { label: "Sign-in page text" },
  render: (args) => ({
    components: { InputRichText },
    setup: () => ({
      args,
      value: ref(
        '<p><strong>New to StockTrack?</strong> Use your <em>work</em> email. For help, see the <a href="https://example.com/help">IT help centre</a> or call <a href="tel:08000000000">0800 000 0000</a>.</p>',
      ),
    }),
    template: `<div class="max-w-xl"><InputRichText v-bind="args" v-model="value" /></div>`,
  }),
};

/**
 * Plain text, e.g. a chat's message box: no toolbar, and the value is the
 * text. Emoji are drawn with Twemoji, as they will be once sent.
 */
export const Plain: Story = {
  args: { label: "Message", hideLabel: true, plain: true, placeholder: "Message Jo", maxLength: 200 },
  render: (args) => ({
    components: { InputRichText },
    setup: () => ({ args, value: ref("See you at 3 😂🎉\nBring snacks 🍕") }),
    template: `<div class="flex max-w-xl flex-col gap-2"><InputRichText v-bind="args" v-model="value" /><pre class="text-xs text-ink/65">{{ JSON.stringify(value) }}</pre></div>`,
  }),
};

/** Emoji in a row stay on one line (ProseMirror puts a separator between them). */
export const ConsecutiveEmoji: Story = {
  args: { label: "Message", hideLabel: true, plain: true },
  render: (args) => ({
    components: { InputRichText },
    setup: () => ({ args, value: ref("So funny 😂🔥🎉 yes") }),
    template: `<div class="max-w-xl"><InputRichText v-bind="args" v-model="value" /></div>`,
  }),
  play: async ({ canvasElement }) => {
    const find = () => [...canvasElement.querySelectorAll<HTMLImageElement>('[contenteditable] img:not(.ProseMirror-separator)')];
    await waitFor(() => {
      if (find().length !== 3) throw new Error("waiting for the editor");
    });
    const emoji = find();
    const tops = new Set(emoji.map((e) => Math.round(e.getBoundingClientRect().top)));
    if (document.querySelector('style[data-tiptap-style]')) throw new Error("Tiptap's own stylesheet was added to the page");
    const separators = [...canvasElement.querySelectorAll('.ProseMirror-separator')].filter((e) => getComputedStyle(e).display !== 'inline');
    if (separators.length) throw new Error(`${separators.length} separators between emoji aren't inline, so they break the line`);
    if (emoji.length !== 3 || tops.size !== 1) throw new Error(`Expected 3 emoji on one line, got ${emoji.length} on ${tops.size} lines`);
  },
};
