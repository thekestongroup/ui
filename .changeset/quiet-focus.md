---
"@thekestongroup/ui": patch
---

- ConfirmDialog, Slideover and Popover: no focus ring when they open, unless the last thing done was a key press. Before, one that opened on its own (e.g. a prompt a few seconds after launch) showed a ring on its first button.
- Notification: on touch screens the × keeps its 44px touch area but sits where the smaller one does, level with the title (it was lower, and pushed in from the edge).
