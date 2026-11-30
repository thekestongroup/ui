# ResultState

> The end of a task: what happened, and what next.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Data/ResultState

## When to use

- After a form or bulk action: "3 users added", "Nobody was added", "Password changed".

## When not to use

- A list with nothing in it: EmptyState.
- A message on a page that's still in use: Alert.

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| type | success, error, warning, info | success | Sets the icon and its colour. |
| title | string | — | Required. What happened. |
| description | string | — | What it means or what to do next. |
| icon | Component | — | A different icon. |
| headingLevel | 1, 2, 3 | 2 |  |
| focus | boolean | true | Move focus to the heading when it appears. |

## Accessibility

- Focus moves to the heading when it appears, so screen readers read the outcome (it usually replaces the form that was sent).
- The icon is decorative; the heading says it in words.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `ResultState.vue` | — |
| iOS (SwiftUI) | — | — |
| Android (Compose) | — | — |
