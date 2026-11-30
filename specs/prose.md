# Prose

> Long-form text written as plain HTML, with Keston's type and spacing.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Element/Prose

## When to use

- Privacy policies, terms, help articles, release notes.

## When not to use

- App screens: build them from components.

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| size | sm, base | base | base for reading pages, sm in a panel or card. |

## Accessibility

- Links look and behave like Link (colour, underline, focus ring). Use Link itself for links that open in a new tab.
- Line length is kept to about 65 characters.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `Prose.vue` | — |
| iOS (SwiftUI) | — | — |
| Android (Compose) | — | — |
