---
"@thekestongroup/ui": minor
---

AudioPlayer: a new component for voice messages and other short recordings, in place of the browser's own `<audio controls>`. Play / pause (with a spinner while it loads), a bar you can drag, click or move with the arrow keys, the time, and a 1× / 1.5× / 2× speed button. Only one plays at a time, it can show a waveform, and its words are translatable. It tracks which parts have been listened to (`v-model:listened`) and colours them in, so skipped parts stay grey, and `marker` shows someone else's position live (a friend listening).
