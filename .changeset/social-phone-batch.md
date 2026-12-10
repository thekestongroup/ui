---
"@thekestongroup/ui": minor
---

- AudioPlayer: `v-model:trim` adds two handles to trim the start and end (the parts left out are dimmed and skipped); pressing play at the end starts again from the beginning; `play()` and `pause()` are exposed.
- EmojiPicker: `autofocus` puts the cursor in the search box (not on touch screens), so typing searches; `gutter="md"` gives it 12px of space inside a popover with none, so its lines reach the popover's edges.
- ContextMenu and Menu: an action that moves focus (e.g. into a message box) keeps it there when the menu closes. A ContextMenu `panel` (e.g. an emoji picker) reaches the menu's edges.
- AppShell and Header: a red dot on the menu button (and the collapse button when collapsed) when a sidebar item has a red badge.
- Picture: without a placeholder, the picture fades in as it loads.
