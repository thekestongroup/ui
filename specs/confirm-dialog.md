# ConfirmDialog

> "Are you sure?" before something that can't easily be undone.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Overlay/ConfirmDialog

## When to use

- Deleting, removing access, leaving an organisation, anything destructive or hard to reverse.

## When not to use

- Saving or other everyday actions: just do them (and offer Undo in a toast where it helps).
- Collecting information: a Slideover.

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| title | string | — | The question, e.g. "Delete 3 applications?" |
| description | string | — | What will happen, and whether it can be undone. Or the description slot. |
| confirmLabel | string | Confirm | A verb: "Delete applications". |
| cancelLabel | string | Cancel |  |
| danger | boolean | false | The action is a danger Button. |
| status | ButtonStatus | idle | `loading` while it runs: spinner, and it can't be closed. |
| loadingText | string | — | Beside the spinner. |
| open | boolean | false | `v-model:open`, or put the trigger in the default slot. |

## Accessibility

- Reka UI's AlertDialog: announced as an alert dialog, focus kept inside, Escape closes.
- Focus starts on Cancel, so an accidental Enter doesn't do it.
- Clicking outside doesn't close it: it's a decision.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `ConfirmDialog.vue` | — |
| iOS (SwiftUI) | — | — |
| Android (Compose) | — | — |
