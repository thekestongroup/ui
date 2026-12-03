---
"@thekestongroup/ui": minor
---

- **SegmentedControl** (new): one choice from two to four short options, as a row of tab-like buttons with optional icons (e.g. Light / Dark / System). A radio group: arrow keys move the choice. `size`, `iconOnly`, `hideLabel`.
- **ThemeSwitcher** has `appearance="segmented"`, and the **Footer** uses it, so the footer is one slim row again.
- **AppLauncher** takes `loginHint` (the signed-in email) and adds `?login_hint=` to the other apps' links, so they sign in as the same account without asking. AppShell passes its `user`'s email. Apps that don't sign in (`signsIn: false`) don't get it.
- **Autofill**: a field the browser fills in is tinted as a whole, rounded corners and padding included, instead of a square behind the text; the text keeps Keston's colour in dark mode.
