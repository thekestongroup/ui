---
"@thekestongroup/ui": minor
---

- `ContextMenu` (new): actions on right-click, opening at the pointer, looking like `Menu`. A row of quick choices at the top (`quick`, e.g. reactions drawn with Twemoji), `danger` items last after a line, and a `panel` slot shown in the menu's place (e.g. a full EmojiPicker after "Other emoji"). Doesn't open on touch screens unless `touch`.
- `Drawer` (new): a panel from the bottom with a handle: drag it or tap it to switch between a lower height and the full height of the screen; dragged down, it closes. `:modal="false"` makes it a panel beside the page (no dimming or focus trap, only Escape closes it), e.g. emoji in place of a phone's keyboard.
- `InputRichText`: emoji are drawn with Twemoji, as everywhere else (the value still has the emoji themselves). `plain` makes it a plain-text box, e.g. a chat's message box: no toolbar, the value is the text, `maxLength`, a `keydown` event before the editor's own (prevent Enter to send), and `selection()`, `setSelection()`, `replace()` and `caretRect()` for the app's own suggestions.
- `EmojiPicker`: the search box's focus ring is no longer cut off at its sides; `flush` takes away the space at the sides of the search box, for a panel with its own padding.
- `ActionList`, `Sidebar`, `TypingIndicator` and `ContextMenu` draw emoji in labels and names with Twemoji.
- `InputRichText` no longer relies on Tiptap adding a `<style>` to the page (blocked by a Content-Security-Policy without inline styles): its spacing, wrapping and the separator ProseMirror puts between two emoji in a row are in its own classes. Two emoji in a row no longer break the line.
