<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import { computed, defineComponent, onBeforeUnmount, ref, watch, watchEffect, type HTMLAttributes, type PropType } from 'vue'
import { EditorContent, useEditor } from '@tiptap/vue-3'
import type { Editor } from '@tiptap/core'
import Document from '@tiptap/extension-document'
import Paragraph from '@tiptap/extension-paragraph'
import Text from '@tiptap/extension-text'
import HardBreak from '@tiptap/extension-hard-break'
import Bold from '@tiptap/extension-bold'
import Italic from '@tiptap/extension-italic'
import Underline from '@tiptap/extension-underline'
import Link from '@tiptap/extension-link'
import { Placeholder, UndoRedo } from '@tiptap/extensions'
import { Bold as BoldIcon, Italic as ItalicIcon, Link as LinkIcon, Underline as UnderlineIcon } from '@lucide/vue'
import { cn } from '../../lib/cn'
import FormField, { type FormFieldStatus } from '../FormField/FormField.vue'
import Button from '../Button/Button.vue'
import Tooltip from '../Tooltip/Tooltip.vue'
import Popover from '../Popover/Popover.vue'
import Input from '../Input/Input.vue'
import { Selection } from '@tiptap/pm/state'
import { EmojiNode, emojiTransaction, offsetAt, plainText, posAt, textToDoc } from './emojiNode'

/**
 * Several lines of text with bold, italic, underline and links, e.g. notes
 * on a student, or a company's sign-in page text with a link to its help
 * pages. No headings, lists or colours, so text looks the same everywhere.
 * Pasted text keeps those and loses everything else.
 *
 * Links: the Link button or Ctrl/⌘+K opens a small panel for the address.
 * Only https://, mailto: and tel: addresses are allowed (never javascript:
 * or plain http). Typed and pasted https:// addresses become links too.
 * Links open in the same tab, so nobody is sent to a new tab unannounced.
 *
 * The value is HTML using only <p>, <br>, <strong>, <em>, <u> and
 * <a href rel>. Sanitise it on the server like any HTML from a browser
 * before showing it elsewhere.
 *
 * Emoji are drawn with Twemoji, as everywhere else in Keston UI (Emoji,
 * EmojiText), whether typed, pasted or added from an EmojiPicker; in the value
 * they're just the emoji.
 *
 * `plain`: plain text with emoji drawn the same way, e.g. a chat's message
 * box: no toolbar or formatting, and the value is the text (lines separated
 * by \n). Shift+Enter starts a new line. For the app's own suggestions (e.g.
 * :name: emoji, @mentions) it has `selection()`, `setSelection()`,
 * `replace()` and `caretRect()`, in offsets into the text; `keydown` comes
 * before the editor's own, so preventing Enter (e.g. to send) stops a new line.
 */
export interface InputRichTextProps {
  /** Visible label. Always set it: it is also the editor's accessible name. */
  label: string
  /** Extra guidance about what to write. */
  helper?: string
  /** Show helper text under the label, or behind a `?` icon next to it. */
  helperPlacement?: 'below' | 'icon'
  /** Keep the label for screen readers only, e.g. in a table of fields with column headings. */
  hideLabel?: boolean
  /** Error message, e.g. from a Zod schema. Overrides `status` / `statusText`. */
  errorText?: string
  /** Colours the field and the status text, e.g. 'loading' while it saves. */
  status?: FormFieldStatus
  /** Message under the field. */
  statusText?: string
  /** Shown in the empty editor, e.g. "Add a note…". */
  placeholder?: string
  /** Plain text (no toolbar or formatting); the value is the text, not HTML. */
  plain?: boolean
  /** Plain: shows an error as soon as the text is too long. Typing is not blocked. */
  maxLength?: number
  disabled?: boolean
  class?: HTMLAttributes['class']
}

const { t } = useI18n()
const props = withDefaults(defineProps<InputRichTextProps>(), {
  helperPlacement: 'below'
})

const emit = defineEmits<{
  /** Before the editor's own handling: prevent it to stop it (e.g. Enter to send). */
  keydown: [event: KeyboardEvent]
  focus: [event: FocusEvent]
  blur: [event: FocusEvent]
}>()

/** The text as HTML (plain: the text); an empty string when there's nothing in it. */
const model = defineModel<string>({ default: '' })

const lengthError = computed(() =>
  props.plain && props.maxLength !== undefined && model.value.length > props.maxLength
    ? t('ui.input.maxLength', { count: props.maxLength })
    : undefined
)
const fieldStatus = computed(() => props.status ?? (lengthError.value ? 'error' : undefined))
const fieldStatusText = computed(() => props.statusText ?? lengthError.value)

// The app's keys first (handleKeyDown runs before the editor's keymaps).
const editorProps = {
  handleKeyDown: (_view: unknown, event: KeyboardEvent) => {
    emit('keydown', event)
    return event.defaultPrevented
  }
}

// Addresses a link may have: secure web pages, email and phone.
const SAFE_LINK = /^(https:\/\/[^\s]+|mailto:[^\s]+|tel:[+\d][\d\s()-]*)$/i

// An empty editor still holds an empty paragraph; report that as ''.
const html = () => {
  const e = editor.value
  if (!e) return ''
  if (props.plain) return plainText(e.state.doc)
  return e.isEmpty ? '' : e.getHTML()
}

const formatting = () => [
    Bold,
    Italic,
    Underline,
    Link.extend({
      // Ctrl/⌘+K opens the link panel, as in most editors.
      addKeyboardShortcuts: () => ({
        'Mod-k': () => {
          openLink()
          return true
        }
      })
    }).configure({
      openOnClick: false,
      autolink: true,
      linkOnPaste: true,
      defaultProtocol: 'https',
      protocols: ['mailto', 'tel'],
      isAllowedUri: (url) => SAFE_LINK.test(url),
      shouldAutoLink: (url) => /^https:\/\//i.test(url),
      // Same tab, no referrer; no target, so no unannounced new tabs.
      HTMLAttributes: { rel: 'noopener noreferrer nofollow', target: null, class: null }
    })
]

const editor = useEditor({
  // Its look comes from the classes below (editable), not a <style> Tiptap
  // would add to the page.
  injectCSS: false,
  content: props.plain ? textToDoc(model.value) : model.value,
  editable: !props.disabled,
  editorProps,
  extensions: [
    Document,
    Paragraph,
    Text,
    HardBreak,
    EmojiNode,
    ...(props.plain ? [] : formatting()),
    UndoRedo,
    Placeholder.configure({ placeholder: () => props.placeholder ?? '' })
  ],
  onUpdate: () => {
    model.value = html()
  },
  onFocus: ({ event }) => emit('focus', event),
  onBlur: ({ event }) => emit('blur', event),
  // Every change, including moving the cursor, updates the toolbar.
  onCreate: ({ editor }) => {
    // Emoji in the starting text, as pictures (not an edit: no undo, no update).
    const tr = emojiTransaction(editor.state)
    if (tr) editor.view.updateState(editor.state.apply(tr))
    // The caret starts at the end, so something added before the box has
    // been used (e.g. an emoji from a picker) goes after what's there.
    const end = Selection.atEnd(editor.state.doc)
    editor.view.updateState(editor.state.apply(editor.state.tr.setSelection(end)))
    updateActive(editor)
  },
  onTransaction: ({ editor }) => updateActive(editor)
})

// Which formats are on at the cursor (or for the next text typed), for the
// toolbar's pressed state. Tiptap's isActive() isn't reactive by itself.
type Mark = 'bold' | 'italic' | 'underline' | 'link'
const active = ref<Record<Mark, boolean>>({ bold: false, italic: false, underline: false, link: false })
function updateActive(e: Editor) {
  active.value = {
    bold: e.isActive('bold'),
    italic: e.isActive('italic'),
    underline: e.isActive('underline'),
    link: e.isActive('link')
  }
}

// ── Links ───────────────────────────────────────────────────────────────────
// A small panel under the Link button: the address, then Add / Update and
// (on a link) Remove. With text selected, the address is put on that text;
// with nothing selected, the address itself is added as the link's text.
const linkOpen = ref(false)
const linkHref = ref('')
const linkError = ref<string>()
// Set here rather than in the template: vue-tsc misreads a literal "//" in
// a template attribute inside nested slots as a comment.
const linkPlaceholder = 'https://'

function openLink() {
  if (props.disabled || !editor.value) return
  linkHref.value = (editor.value.getAttributes('link').href as string | undefined) ?? ''
  linkError.value = undefined
  linkOpen.value = true
}

function applyLink() {
  const e = editor.value
  if (!e) return
  const href = linkHref.value.trim()
  if (!SAFE_LINK.test(href)) {
    linkError.value = t('ui.inputRichText.linkInvalid')
    return
  }
  if (e.state.selection.empty && !e.isActive('link')) {
    e.chain().focus().insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] }).run()
  } else {
    e.chain().focus().extendMarkRange('link').setLink({ href }).run()
  }
  linkOpen.value = false
}

function removeLink() {
  editor.value?.chain().focus().extendMarkRange('link').unsetLink().run()
  linkOpen.value = false
}

// A value set from outside (e.g. a form reset) replaces the text; the
// editor's own updates come back unchanged and are skipped.
watch(model, (value) => {
  if (editor.value && value !== html()) editor.value.commands.setContent(props.plain ? textToDoc(value) : value, { emitUpdate: false })
})

// ── For the app (plain text): the caret and changes, as offsets into the text ──
defineExpose({
  focus: () => editor.value?.commands.focus(),
  blur: () => editor.value?.commands.blur(),
  /** The editable element. */
  element: () => editor.value?.view.dom as HTMLElement | undefined,
  /** Where the selection starts and ends, in the text. */
  selection: () => {
    const e = editor.value
    if (!e) return { start: model.value.length, end: model.value.length }
    const { from, to } = e.state.selection
    return { start: offsetAt(e.state.doc, from), end: offsetAt(e.state.doc, to) }
  },
  /** Moves the caret (or selects from start to end). */
  setSelection: (start: number, end = start) => {
    const e = editor.value
    if (!e) return
    const doc = e.state.doc
    e.commands.setTextSelection({ from: posAt(doc, start), to: posAt(doc, end) })
  },
  /** Replaces the text from start to end (e.g. ":jo" with 😂), leaving the caret after it. Undoable. */
  replace: (start: number, end: number, text: string) => {
    const e = editor.value
    if (!e) return
    const doc = e.state.doc
    const from = posAt(doc, start)
    const to = posAt(doc, end)
    const lines = text.split('\n')
    const content = lines.flatMap((line, i) => [...(i ? [{ type: 'hardBreak' }] : []), ...(line ? [{ type: 'text', text: line }] : [])])
    e.chain().insertContentAt({ from, to }, content).run()
  },
  /** Where on screen the caret would be at an offset in the text (default: the caret). */
  caretRect: (offset?: number) => {
    const e = editor.value
    if (!e) return undefined
    const pos = offset === undefined ? e.state.selection.head : posAt(e.state.doc, offset)
    const c = e.view.coordsAtPos(pos)
    return new DOMRect(c.left, c.top, 0, c.bottom - c.top)
  }
})

watch(
  () => props.disabled,
  (disabled) => editor.value?.setEditable(!disabled)
)

onBeforeUnmount(() => editor.value?.destroy())

// The editable area gets the id and ARIA values FormField hands out. It's a
// contenteditable <div>, so it needs the textbox role and the label by id.
// A render-less child, so the values (only known inside FormField's slot)
// are applied in a watcher rather than while rendering.
type FieldIds = { id: string; labelId: string; describedBy?: string; invalid?: true }
const EditorAttributes = defineComponent({
  props: { ids: { type: Object as PropType<FieldIds>, required: true } },
  setup(attrs) {
    watchEffect(() => {
      const { id, labelId, describedBy, invalid } = attrs.ids
      editor.value?.setOptions({
        editorProps: {
          ...editorProps,
          attributes: {
            id,
            role: 'textbox',
            'aria-multiline': 'true',
            'aria-labelledby': labelId,
            ...(describedBy ? { 'aria-describedby': describedBy } : {}),
            ...(invalid ? { 'aria-invalid': 'true' } : {}),
            class: editable
          }
        }
      })
    })
    return () => null
  }
})

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)
const mod = isMac ? '⌘' : 'Ctrl+'

const marks = [
  { name: 'bold', get label() { return t('ui.inputRichText.bold') }, icon: BoldIcon, key: 'B', toggle: () => editor.value?.chain().focus().toggleBold().run() },
  { name: 'italic', get label() { return t('ui.inputRichText.italic') }, icon: ItalicIcon, key: 'I', toggle: () => editor.value?.chain().focus().toggleItalic().run() },
  { name: 'underline', get label() { return t('ui.inputRichText.underline') }, icon: UnderlineIcon, key: 'U', toggle: () => editor.value?.chain().focus().toggleUnderline().run() }
] as const

// The text area: at least 4 lines, then it grows to 15 lines and scrolls.
// Paragraphs are 8px apart. The placeholder is drawn by Tiptap's Placeholder
// extension on the first empty paragraph.
const editable = [
  // 16px on touch screens, so iPhone doesn't zoom in when it's tapped.
  'min-h-24 max-h-80 overflow-y-auto px-3 py-2 text-sm pointer-coarse:text-base outline-none cursor-text',
  '[&_p+p]:mt-2',
  // What Tiptap's own stylesheet does (it isn't injected: apps whose
  // Content-Security-Policy forbids inline styles would never get it):
  // spaces and line breaks kept, long words wrapped, no ligatures, and the
  // <img class="ProseMirror-separator"> ProseMirror puts between two
  // pictures in a row (two emoji) kept inline and empty. (Tailwind makes
  // every img a block, which would break the line there.)
  'relative break-words whitespace-break-spaces [font-variant-ligatures:none] [font-feature-settings:"liga"_0]',
  '[&_[contenteditable=false]]:whitespace-normal',
  '[&_.ProseMirror-separator]:inline! [&_.ProseMirror-separator]:m-0! [&_.ProseMirror-separator]:size-0! [&_.ProseMirror-separator]:border-none!',
  '[&.ProseMirror-hideselection]:caret-transparent [&.ProseMirror-hideselection_*::selection]:bg-transparent',
  '[&_a]:text-primary-fg [&_a]:underline [&_a]:underline-offset-2',
  '[&_p.is-editor-empty:first-child]:before:pointer-events-none [&_p.is-editor-empty:first-child]:before:float-left',
  '[&_p.is-editor-empty:first-child]:before:h-0 [&_p.is-editor-empty:first-child]:before:text-ink/55',
  '[&_p.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]'
].join(' ')
</script>

<template>
  <FormField
    :label="label"
    :helper="helper"
    :helper-placement="helperPlacement"
    :hide-label="hideLabel"
    :error-text="errorText"
    :status="fieldStatus"
    :status-text="fieldStatusText"
    :disabled="disabled"
    :class="props.class"
  >
    <template #default="field">
      <!-- Fills FormField's box: negative margins cancel its padding, so the
           toolbar's line and the text area run to the edges. -->
      <div class="-mx-3 -my-2 flex min-w-0 flex-1 flex-col self-stretch">
        <!-- Pressing a button keeps focus (and the selection) in the text. -->
        <div
          v-if="!plain"
          role="toolbar"
          :aria-label="t('ui.inputRichText.formattingFor', { label })"
          :aria-controls="field.id"
          class="flex items-center gap-0.5 border-b border-ink/10 px-1.5 py-1 [&_svg]:opacity-100!"
          @mousedown.prevent
        >
          <Tooltip v-for="mark in marks" :key="mark.name" :text="`${mark.label} (${mod}${mark.key})`" :disabled="disabled">
            <Button
              variant="ghost"
              size="sm"
              square
              :aria-label="mark.label"
              :aria-pressed="active[mark.name]"
              :aria-keyshortcuts="`${isMac ? 'Meta' : 'Control'}+${mark.key}`"
              :disabled="disabled"
              class="aria-pressed:bg-selected"
              @click="mark.toggle()"
            >
              <component :is="mark.icon" />
            </Button>
          </Tooltip>
          <!-- Link: opens a panel for the address (also Ctrl/⌘+K). -->
          <Popover v-model:open="linkOpen" :content="{ side: 'bottom', align: 'start', sideOffset: 6 }">
            <template #default>
            <Tooltip :text="`${t('ui.inputRichText.link')} (${mod}K)`" :disabled="disabled">
              <Button
                variant="ghost"
                size="sm"
                square
                :aria-label="t('ui.inputRichText.link')"
                aria-haspopup="dialog"
                :aria-keyshortcuts="`${isMac ? 'Meta' : 'Control'}+K`"
                :disabled="disabled"
                :class="active.link && 'bg-selected'"
                @click.prevent="openLink"
              >
                <LinkIcon />
              </Button>
            </Tooltip>
            </template>
            <template #content>
              <form class="flex w-72 flex-col gap-3 p-3" novalidate @submit.prevent="applyLink" @mousedown.stop>
                <Input
                  v-model="linkHref"
                  :label="t('ui.inputRichText.linkAddress')"
                  type="url"
                  inputmode="url"
                  :placeholder="linkPlaceholder"
                  autocomplete="off"
                  spellcheck="false"
                  :error-text="linkError"
                />
                <div class="flex justify-end gap-2">
                  <Button v-if="active.link" size="sm" variant="ghost" @click="removeLink">{{ t('ui.inputRichText.removeLink') }}</Button>
                  <Button size="sm" variant="primary" type="submit">
                    {{ active.link ? t('ui.inputRichText.updateLink') : t('ui.inputRichText.addLink') }}
                  </Button>
                </div>
              </form>
            </template>
          </Popover>
        </div>
        <EditorAttributes :ids="field" />
        <EditorContent :editor="editor" :class="cn('min-w-0', disabled && 'cursor-not-allowed [&_*]:cursor-not-allowed')" />
      </div>
    </template>
  </FormField>
</template>
