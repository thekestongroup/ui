# Drawer

> A panel from the bottom of the screen with a handle to drag it to the full height, like a phone's sheets.

**Status:** Draft · **Storybook:** Components/Overlay/Drawer

## When to use

- On a phone, things to pick from or do without leaving the page, that sometimes need more room: emoji, GIFs, a share sheet.
- `modal` false: a panel beside the page, e.g. emoji in place of the keyboard while the message box above keeps working.

## When not to use

- Editing a record or a form: `Slideover`.
- A question before something can't be undone: `ConfirmDialog`.

## Anatomy

| Part | Required | Notes |
|---|---|---|
| Handle | Yes | A bar at the top: drag it, or tap it (Enter, ↑ / ↓) to switch heights. |
| Title | Yes | Read by screen readers; shown with `showTitle`. |
| Body | Yes | The default slot, filling the rest. |

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| title | string | — | Its name |
| description | string | — | Text under the title |
| showTitle | boolean | false | Show the title at the top |
| height | CSS length | min(50dvh, 26rem) | The lower height |
| open | boolean (v-model) | false | Whether it's open |
| expanded | boolean (v-model) | false | At the full height of the screen; back to the lower height each time it opens |
| modal | boolean | true | False: no dimming, no focus trap, the page keeps working, only Escape closes it |
| dismissible | boolean | true | Close on Escape and (modal) tapping outside |

## Behaviour

- Dragging: the height follows the finger; on letting go it settles at the height it was moved towards (a flick decides). Dragged well below the lower height, it closes (if dismissible). Moving under 6px is a tap.
- Slides up from the bottom (fades with reduced motion); height changes take 200ms.
- Not modal: focus isn't moved into it or back when it closes; the page decides.

## Accessibility

- Reka UI's Dialog: named by its title. The handle is a button named "Make taller" / "Make shorter" with `aria-expanded`.
- The handle's touch area is the panel's width and 24px tall.

## Tokens used

`bg-surface-elevated`, `border-ink/10`, `shadow-xl`, `rounded-t-xl`; the handle `bg-ink/25`.
