# FileUpload

> Choosing files to upload: a button that opens the file picker, optionally with an area to drop files onto.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Form/FileUpload

## When to use

- Uploading a photo, importing a CSV, adding documents.
- `drop` when files are the main thing on the page or card (a tool that works on a file).

## When not to use

- Typing text: an Input or InputTextArea.

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| label | string | Choose a file / Choose files | The button's text. |
| accept | string | — | As `<input accept>`. Dropped files are filtered the same way. |
| multiple | boolean | false |  |
| drop | boolean | false | A dashed drop area around the button. |
| description | string | Drop a file here, or choose one. | Text in the drop area. |
| variant / size / status | Button props | basic / md / idle | Passed to the button; `status="loading"` while uploading. |
| disabled | boolean | false |  |

## Accessibility

- The button is always there, so it works by keyboard, touch and screen reader; dropping is a shortcut for mouse users.
- The real file input is hidden from everyone; the button opens it.
- Emits `select` with the files. It doesn't upload anything itself.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `FileUpload.vue` | — |
| iOS (SwiftUI) | — | — |
| Android (Compose) | — | — |
