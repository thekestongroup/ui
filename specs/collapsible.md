# Collapsible

> A section that opens and closes: "Advanced options", "Customise rules".

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Element/Collapsible

## When to use

- Options most people won't need, at the end of a form or card.
- Help text people can open if they want it.

## When not to use

- Navigating between views: Tabs.
- Hiding something people need to do the task: show it.

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| title | string | — | The row's text. |
| defaultOpen | boolean | false | Start open. |
| open | boolean | — | `v-model:open` to control it. |
| divided | boolean | false | A line above it. |
| disabled | boolean | false |  |

## Accessibility

- The title row is a button with aria-expanded and aria-controls (Reka UI's Collapsible).
- The chevron points right when closed and down when open.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `Collapsible.vue` | — |
| iOS (SwiftUI) | — | — |
| Android (Compose) | — | — |
