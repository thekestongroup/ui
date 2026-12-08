---
"@thekestongroup/ui": minor
---

ActionList: `inset`, for a list edge to edge inside a Card with `padding="none"`, like Table's `inset`: a line above the list and under every row, rows lined up with the card's title, notes in the middle of their row, then a little space.

PageHeader: a `leading` slot, left of the title and description and as tall as both, e.g. for an app's icon.

Table: `reorderable`, a drag handle at the start of each row to put rows in order, by mouse, pen, touch, or the up and down arrow keys (the new position is read out). The whole handle cell drags. While dragging, the row is lifted and follows the pointer and the rows it passes slide out of its way; on drop, rows glide into place (Escape cancels). Cell slots get `move(to)`, which moves a row the same way, lifted and slid, e.g. for a menu's "Move up". It reports `@reorder` (from, to); the new `moveItem(list, from, to)` applies it. No animation with reduced motion. "Loading…" is now translatable too.

Menu: items can have a `hint`, shown in a tooltip on hover or focus and read out by screen readers, e.g. why a turned-off item is off ("This message is too old to edit").

AppShell: the mobile menu's title bar shows the header's `logo` (or `lockup`) too, so it looks the same as the header.

Slideover: a title with no description is centred on the close button, not at its top.

Button: on touch screens, small and medium buttons (44px tall) widen their side padding to keep the same shape as on desktop: twice the space at the sides as above and below.
