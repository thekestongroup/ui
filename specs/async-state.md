# AsyncState

> The loading, error and empty states of anything that loads data, the same everywhere.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Data/AsyncState

## When to use

- Any page, card or panel that fetches data.

## When not to use

- A single control that's busy: Button's `status`.

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| loading | boolean | false | Shows a centred spinner. |
| error | string | — | Shows "Couldn't load this" with the reason. |
| retryable | boolean | false | Try again under the error (emits `retry`). |
| empty | boolean | false | Shows the empty state. |
| emptyTitle / emptyDescription / emptyIcon | — | — | The EmptyState's content. Or the empty slot. |
| card | boolean | false | Error and empty states in a Card. |

## Accessibility

- The error is announced (role=alert).
- The spinner has a label for screen readers (default "Loading").

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `AsyncState.vue` | — |
| iOS (SwiftUI) | — | — |
| Android (Compose) | — | — |
