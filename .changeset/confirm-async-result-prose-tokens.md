---
"@thekestongroup/ui": minor
---

More shared pieces, and native tokens generated from the theme.

- **ConfirmDialog**: "Are you sure?" before destructive actions. Focus starts on Cancel; a `danger` action; stays open with a spinner while the work runs.
- **AsyncState**: loading, couldn't load (with Try again) and empty states around any content that loads data.
- **ResultState**: the end of a task ("3 users added"), focusing its heading so the outcome is read out.
- **Prose**: long-form text (privacy, terms, help) styled from plain HTML.
- **Steps**: "Step 2 of 3 – Licences" under the segments, as in Slideover; with `v-model:step`, finished segments go back to their step.
- Notifications' "Show more" pill uses the floating-panel colour.
- **Native tokens**: `pnpm tokens` generates `tokens/tokens.json`, `KestonColors.swift` and `KestonColors.kt` from theme.css (light and dark, including mixed and see-through colours); CI fails if they're out of date.
