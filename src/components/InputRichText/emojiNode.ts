// Emoji in the editor drawn with Twemoji, like everywhere else (Emoji,
// EmojiText), rather than the device's own.
//
// Each emoji is an inline atom holding the emoji itself. In the editor it's a
// picture (alt: the emoji, so if the picture can't load the device's emoji
// shows); everywhere else (the value, getText, copying) it's just the emoji
// as text. Emoji typed, pasted or set as text become these as they arrive.
import { Node } from '@tiptap/core'
import { Plugin, PluginKey, type EditorState, type Transaction } from '@tiptap/pm/state'
import type { DOMOutputSpec, Node as PMNode } from '@tiptap/pm/model'
import { emojiUrl, nativeEmoji, splitEmoji } from '../../emoji'

const key = new PluginKey('kestonEmoji')

export const EmojiNode = Node.create({
  name: 'emoji',
  group: 'inline',
  inline: true,
  atom: true,
  selectable: false,
  draggable: false,

  addAttributes() {
    return { emoji: { default: '' } }
  },

  // In the value and when copied: the emoji itself. A string is a text node.
  renderHTML({ node }) {
    // ProseMirror draws a plain string as a text node (the types don't say so).
    return node.attrs.emoji as unknown as DOMOutputSpec
  },
  renderText({ node }) {
    return node.attrs.emoji as string
  },

  addNodeView() {
    return ({ node }) => {
      const emoji = node.attrs.emoji as string
      // The device's own emoji (iPhones and iPads): just the character.
      if (nativeEmoji()) {
        const span = document.createElement('span')
        span.textContent = emoji
        return { dom: span }
      }
      const img = document.createElement('img')
      img.src = emojiUrl(emoji)
      img.alt = emoji
      img.draggable = false
      img.setAttribute('aria-label', emoji)
      // Text-sized, sitting on the line, like Emoji.
      img.className = 'inline-block size-[1.375em] align-[-0.3em]'
      return { dom: img }
    }
  },

  addProseMirrorPlugins() {
    return [
      new Plugin({
        key,
        // After every change: emoji in text become emoji nodes.
        appendTransaction(transactions, _old, state) {
          if (!transactions.some((t) => t.docChanged)) return null
          return emojiTransaction(state)
        }
      })
    ]
  }
})

/** The text of a node (emoji as themselves, line breaks as \n). */
export const leafText = (n: PMNode) => (n.type.name === 'emoji' ? (n.attrs.emoji as string) : n.type.name === 'hardBreak' ? '\n' : '')

/** The document as plain text: paragraphs and line breaks as \n. */
export function plainText(doc: PMNode) {
  return doc.textBetween(0, doc.content.size, '\n', leafText)
}

/** Where (as a position in the document) an offset in the plain text is. */
export function posAt(doc: PMNode, offset: number) {
  let count = 0
  let result: number | undefined
  doc.forEach((block, blockPos, index) => {
    if (result !== undefined) return
    if (index > 0) count += 1
    const start = blockPos + 1
    block.forEach((child, childOffset) => {
      if (result !== undefined) return
      const pos = start + childOffset
      const len = child.isText ? child.text!.length : leafText(child).length
      if (offset <= count + len) {
        // In the middle of an emoji: after it.
        result = child.isText ? pos + (offset - count) : offset === count ? pos : pos + child.nodeSize
        return
      }
      count += len
    })
    if (result === undefined && offset <= count) result = start + block.content.size
  })
  return result ?? doc.content.size - 1
}

/** The offset in the plain text of a position in the document. */
export function offsetAt(doc: PMNode, pos: number) {
  return doc.textBetween(0, pos, '\n', leafText).length
}

/** Plain text as the editor's content: a paragraph per line. */
export function textToDoc(text: string) {
  return {
    type: 'doc',
    content: text.split('\n').map((line) => ({ type: 'paragraph', content: line ? [{ type: 'text', text: line }] : [] }))
  }
}

/** A change turning emoji in the text into emoji nodes, or null if there are none. */
export function emojiTransaction(state: EditorState): Transaction | null {
  const type = state.schema.nodes.emoji
  if (!type) return null
  const found: Array<{ from: number; to: number; emoji: string }> = []
  state.doc.descendants((n: PMNode, pos: number) => {
    if (!n.isText || !n.text) return
    let at = 0
    for (const part of splitEmoji(n.text)) {
      if (part.emoji) found.push({ from: pos + at, to: pos + at + part.text.length, emoji: part.text })
      at += part.text.length
    }
  })
  if (!found.length) return null
  const tr = state.tr
  // From the end, so earlier positions stay right.
  for (const f of found.reverse()) tr.replaceWith(f.from, f.to, type.create({ emoji: f.emoji }))
  return tr
}
