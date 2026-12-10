---
"@thekestongroup/ui": minor
---

- `EmojiPicker`: `nav="bottom"` (categories along the bottom, bigger emoji) and `backspace` (a delete key), for a panel in place of a phone's keyboard, like Discord's app.
- `SegmentedControl`: `block` fills the width, the options sharing it.
- `ActionList`: `danger` on an item makes it red, e.g. Delete.
- `Emoji` shows the device's own emoji until its Twemoji picture arrives (and keeps it if the picture can't load), so a slow connection never shows blank squares.
- `commonEmoji`: the 165 most used emoji, for an app to keep on the device ahead of time.
