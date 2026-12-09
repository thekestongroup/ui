---
"@thekestongroup/ui": minor
---

AudioPlayer:
- Someone else's progress: `markerListened` (their heard parts) shows as a light blue overlay, and `marker` is a blue line; your own stays the accent colour. While `markerPlaying`, it moves on by itself, so start / stop / jump events are enough; when one shows it guessed wrong, the line and their heard part slide to where they really are.
- How much has downloaded shows in a darker grey, like a video player's buffer bar (long recordings stream as they play).
- While it's loading the play button shows a spinner; pressing it stops loading.
