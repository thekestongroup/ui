---
"@thekestongroup/ui": minor
---

- Drawer: on a touch screen it can be dragged from anywhere on it, not just the handle (down once what's under the finger is scrolled to its top, up while it's at the lower height; `data-drawer-no-drag` opts a part out). Holding a finger on it no longer selects its text.
- Emoji: iPhones and iPads use Apple's own emoji instead of Twemoji (`setNativeEmoji` and `nativeEmoji` to change or check it). The device's emoji under a Twemoji picture is hidden properly, so it no longer shows round the edges (e.g. a line at the left of ❤️).
- AppShell and Header: the red dot on the menu button is the same red as the sidebar's red badges.
- NotificationPane: tapping anywhere on a notification with an action (e.g. Open) does it, so it goes straight to what it's about.
