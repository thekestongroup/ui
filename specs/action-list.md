# ActionList

> A list of things to pick one of and go to: accounts, organisations, apps.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Navigation/ActionList

## When to use

- Choosing an account or organisation to switch to.
- A short list of places to go, each with a line of detail.

## When not to use

- Rows of data people compare: a Table.
- One choice saved with a form: RadioGroup or CardSelect.
- Actions on one record: a Menu.

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| items | ActionListItem[] | — | `label`, `description`, `icon`, `to` / `href` (a link) or neither (a button that emits `select`), `disabled`, `current`, `loading`, `note` (a short label at the top right, e.g. "Needs a code"). |
| label | string | — | Required. What the list is, for screen readers. |
| linkComponent | string / Component | a | For items with `to`, e.g. RouterLink. |
| appearance | boxed, plain | boxed | boxed: a bordered box. plain: no box, a line under each row, lined up with the text around it (an account chooser). |
| chevron | boolean | true | The arrow at the end of each row. |

## Accessibility

- Each row is one button or link, so the whole row is one Tab stop and one name.
- `current` sets aria-current; `loading` sets aria-busy and shows a spinner.
- Slots for an Avatar (leading), Badges (badges) and a second action beside the row (after), which stays outside the row's button.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `ActionList.vue` | — |
| iOS (SwiftUI) | — | — |
| Android (Compose) | — | — |
