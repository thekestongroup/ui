# Alert

> A message that stays on the page until it's dealt with: a problem, a warning, a success or information people need here.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Element/Alert

## When to use

- Something people need to know on this page: a problem to fix before continuing, a warning about the data, a confirmation that stays (e.g. "All services are running").
- `appearance="banner"` under the Header for something about the whole app (a support session, an incident).

## When not to use

- Something that has just happened: a toast Notification.
- A field's error: the field's `errorText`.
- An explanation people may not need: helper text or an InfoTip.

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| type | info, success, warning, error | info | Sets the icon and colour, and the word screen readers hear first ("Warning: …"). |
| title | string | — | The message in a few words. Bold. |
| description | string | — | More detail. Or use the default slot for links and bold text. |
| appearance | card, banner | card | Card: rounded box in the page. Banner: full width with a line under it. |
| icon | Component | — | A different icon from the type's. |
| dismissible | boolean | false | Show × (emits `dismiss`). |
| live | boolean | false | Announce when it appears: role=alert for errors, status for the rest. Only for alerts shown in response to something. |

## Accessibility

- The type is said in words ("Warning:"), as colour and icon don't reach screen readers.
- Not announced by default: alerts on the page from the start are read in order like any text. Use `live` for ones that appear after an action.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `Alert.vue` | — |
| iOS (SwiftUI) | — | — |
| Android (Compose) | — | — |
