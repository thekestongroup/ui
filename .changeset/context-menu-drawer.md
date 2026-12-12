---
"@thekestongroup/ui": minor
---

- ContextMenu: pressing and holding on a touch screen opens the same options in a Drawer from the bottom: the `quick` row as big squares, then the items. Right-click still opens the menu.
  - New props: `title` (the drawer's name), `quickHint` (a line under the quick row), and `canOpen(event)` (return false to not open, e.g. on a link).
  - New item options: `current` (ringed) and `onHold` (holding it in the drawer does this instead).
  - The `panel` slot gets `drawer`.
  - `touch: false` leaves press and hold alone.
- AppShell: on a phone, swiping right from the screen's left edge opens the sidebar, and swiping left on it closes it.
- ActionList rows, and Slideover headers on touch screens, can't be selected by pressing and holding.
- Drawer: an action that moves focus elsewhere (e.g. into a message box) keeps it there when the drawer closes.
