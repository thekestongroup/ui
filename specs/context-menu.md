# ContextMenu

> What you can do with something, on right-click, opening where the pointer is.

**Status:** Draft · **Storybook:** Components/Overlay/ContextMenu

## When to use

- Actions on one thing people point at a lot (a message, a file, a row), as a shortcut.

## When not to use

- As the only way to an action: right-click isn't discoverable and phones don't have it. Offer the same actions in a `Menu` (⋯) or a hover bar too.
- On touch screens: press and hold belongs to the app (e.g. a `Slideover` or `Drawer` from the bottom). It doesn't open there unless `touch`.

## Anatomy

| Part | Required | Notes |
|---|---|---|
| Area | Yes | The default slot. `as-child` makes the slot's element the area. |
| Quick row | No | `quick`: square choices at the top, e.g. reactions (`emoji` drawn with Twemoji). |
| Items | Yes | `items`, as in `Menu`. `danger` ones go last, red, after a line. |
| Panel | No | The `panel` slot, shown in the menu's place after an item with `opensPanel` (e.g. a full EmojiPicker). |

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| items | ContextMenuItem[] | [] | label, icon or emoji, onSelect, href / to, disabled, hint, danger, opensPanel |
| quick | ContextMenuItem[] | [] | Square choices above the items |
| quickLabel | string | — | Name of the quick row |
| open | boolean (v-model) | false | Whether it's open |
| touch | boolean | false | Open with press and hold on touch screens too |
| disabled | boolean | false | The browser's own menu shows instead |

## Behaviour

- Opens at the pointer on right-click, or at the area on the keyboard's menu key / Shift+F10.
- Arrow keys move between items (the quick row first), typing jumps to one, Escape closes it.
- Keys typed in the panel (e.g. a search box) stay in the panel; Escape still closes.
- Not modal: the page keeps scrolling.

## Accessibility

- Reka UI's ContextMenu: `role="menu"`, items `role="menuitem"`; the quick row is a named group, each square named by its `label`.
- Rows are 32px, 44px on touch screens; squares 36px, 44px on touch screens.

## Tokens used

As `Menu` and Popover: `bg-surface-elevated`, `border-ink/10`, `shadow-md`, `bg-selected` (highlighted), `text-red-fg` (danger).
