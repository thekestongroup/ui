---
"@thekestongroup/ui": patch
---

- Popovers, menus, drawers, Slideovers, toasts, ConfirmDialog and the other floating things are the header's colour (`surface-elevated` is now the same as `surface` in dark mode). What sits on them (`surface-raised`) is a step lighter, the old floating colour.
- AppShell: the phone menu is the same colour as the header and the wide screen's sidebar (new token `surface-base`).
- ContextMenu's drawer: a `quick-hint` slot under the quick row (given `openPanel`), e.g. "Double-tap a message to ❤️ Edit"; the `panel` slot gets `back`, to return to the items. Its quick squares and boxes of rows have the same corners as Buttons.
- EmojiPicker: in a Drawer, its category buttons went one category early (Food showed Nature); positions are now measured on screen, so they land on their own category anywhere.
- Corners are a step rounder: controls (Button, fields, Select, Chip, menu and Sidebar items) 6px, surfaces (Card, Alert, menus, popovers, dialogs, toasts) 12px, small marks (Checkbox) 4px, a Drawer's top 16px. Set once in the theme (`--radius`, `--radius-lg`, `--radius-sm`), so apps' own `rounded`, `rounded-lg` and `rounded-sm` follow.
- Drawer: at its full height it stops a little short of the top of the screen (below the status bar), keeping its rounded top, so it's clearly still a drawer.
- ContextMenu's drawer: a panel (e.g. an emoji picker) fills the drawer, at either height.
- Toasts can be pressed while a drawer, dialog or Slideover is open (they were blocked, e.g. "Switch" to a new version), and pressing one doesn't close it.
- EmojiPicker: the category buttons glide to their section rather than jumping.
- Tabs: the line under the tabs runs the full width of the list (a little stronger), with the open tab's underline sitting on it. Part of the spec now, in the component's docs.
- Tabs: `bleed`, for full-width tabs on a phone: the tab list runs past the page's padding (`--tabs-bleed`, 1rem by default) so its line goes edge to edge. `block` (the tabs share the width) is documented as the full-width option, with a FullWidth story.
- Slideover: on a touch screen, swipe it back towards its edge to close it; it follows your finger (a third of the way, or a flick). AppShell's phone menu uses it.
- ContextMenu: one inside another (e.g. a person's name inside a message) works: the innermost opens, for right-click and press and hold.
- Tabs with no content of their own (a feed below them) leave no gap under the tabs.
- Sidebar: a section with `bottom: true` sits at the bottom of the sidebar (e.g. profile and settings), however short the rest is.
