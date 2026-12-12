---
"@thekestongroup/ui": patch
---

- Popovers, menus, drawers, Slideovers, toasts, ConfirmDialog and the other floating things are the header's colour (`surface-elevated` is now the same as `surface` in dark mode). What sits on them (`surface-raised`) is a step lighter, the old floating colour.
- AppShell: the phone menu is the same colour as the header and the wide screen's sidebar (new token `surface-base`).
- ContextMenu's drawer: a `quick-hint` slot under the quick row (given `openPanel`), e.g. "Double-tap a message to ❤️ Edit"; the `panel` slot gets `back`, to return to the items. Its quick squares and boxes of rows have the same corners as Buttons.
- EmojiPicker: in a Drawer, its category buttons went one category early (Food showed Nature); positions are now measured on screen, so they land on their own category anywhere.
