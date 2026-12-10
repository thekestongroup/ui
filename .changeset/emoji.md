---
"@thekestongroup/ui": minor
---

Emoji that look the same on every device, like Discord:
- `Emoji` and `EmojiText`: emoji drawn with Discord's Twemoji (@discordapp/twemoji); a message of only emoji is drawn big.
- `EmojiPicker`: search by Discord's names (`:joy:`, `:rofl:`, `:thumbsup:` …) or other words, categories down the side, frequently used first, skin tones, and the hovered emoji's name along the bottom.
- `loadEmoji`, `searchEmoji`, `emojiNamed`, `replaceEmojiNames` (":joy:" → 😂) and `splitEmoji`, for typing emoji by name.
- `@thekestongroup/ui/vite-emoji`: a Vite plugin that serves the pictures at `/emoji/` and copies them into the build.
