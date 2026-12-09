# AudioPlayer

> Plays a short recording, such as a voice message, with the same controls in every browser.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Element/AudioPlayer

## When to use

- Voice messages and other short recordings people play in place: in a chat, a comment, a note.
- Anywhere you'd otherwise use the browser's own `<audio controls>`, which looks different in every browser and can't be translated.

## When not to use

- Video: use a video player.
- Sound that plays by itself (alerts, effects): no controls are needed.

## Anatomy

| Part | Required | Notes |
|---|---|---|
| container | Yes | A box: card radius (`rounded-lg`), 1px `ink 10%` outline, `surface` background, so it fits on any background. |
| play button | Yes | Primary, small, square (44px on touch screens). Play, Pause, or a spinner while the recording loads. |
| bar | Yes | A slider. A thin line with a fill and a handle, or a waveform with `waveform`. |
| time | Yes | Position / length, e.g. `0:04 / 0:11`. "Couldn't play this recording" if it fails to load. |
| speed button | Yes | Ghost, small. 1×, 1.5×, 2×, in turn. |

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| src | string | — | The recording's address. |
| label | string | — | What it is, e.g. "Voice message from Sam". The group's accessible name; not shown. |
| duration | number | — | Length in seconds, if known. Shown before loading, and used when the file doesn't give its length. |
| preload | `metadata` \| `none` \| `auto` | `metadata` | How much to load before play. `none` saves data. |
| waveform | number[] | — | Heights from 0 to 1. The bar becomes a waveform that fills as it plays. |
| rate | number | 1 | Playback speed, `v-model:rate`. |

Events: `play`, `pause`, `ended`, and `timeupdate` (the position in seconds, a few times a second while playing and on seeking).

## States

| State | Appearance | Notes |
|---|---|---|
| Ready | Play icon, length shown | |
| Loading | Spinner in the play button | After play, until the audio can play. The group is `aria-busy`. |
| Playing | Pause icon, bar fills | |
| Ended | Back to the start, play icon | |
| Failed | Time replaced by the error, in red | Play tries again. |
| Bar hovered / dragged | Handle grows | |
| Bar focused | Focus ring round the bar | |

## Behaviour

- Only one player plays at a time: starting one pauses any other, and a video starting on the page pauses it too.
- Keyboard: Tab to the play button, the bar and the speed button. On the bar, arrow keys move 5 seconds, Page Up / Page Down a tenth, Home / End the start and end.
- Pointer / touch: press or drag anywhere on the bar to move.
- The bar follows the position every frame while playing. With reduced motion, the handle and waveform don't animate their changes.
- Recordings made in a browser often don't say how long they are: give `duration`, or the player works it out once the file's details load.

## Accessibility

- The whole player is a group named by `label`.
- The bar is a `slider` named "Position", valued in seconds, read as "0:04 of 0:11".
- The play button is named Play or Pause; the speed button starts with what it shows ("1.5× speed") so voice control finds it.
- Targets: the play button is a normal button, the bar is as tall as the buttons (26px, 44px on touch screens), so the padding is even all round.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `AudioPlayer.vue` | — |
| iOS (SwiftUI) | — | AVPlayer, with the same controls. |
| Android (Compose) | — | Media3, with the same controls. |

## Tokens used

| Token | Used for |
|---|---|
| surface, ink 10% | Container background and outline |
| accent | Play button, bar fill, handle, played waveform |
| ink 15% / 25% | Bar track, unplayed waveform |
| ink 65% | Time |
| red-fg | Failed message |

## Do / Don't

| Do | Don't |
|---|---|
| Give a label that says whose recording it is | Label every player just "Audio" |
| Pass `duration` when you store it | Hide the length until it's played |
| Use `preload="none"` when someone's saving data | Load every recording in a long chat |
