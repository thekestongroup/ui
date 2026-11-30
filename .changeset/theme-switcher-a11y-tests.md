---
"@thekestongroup/ui": minor
---

Theme choice, going back in steps, and accessibility checks.

- **ThemeSwitcher**, `initTheme()` and `useTheme()`: Light, Dark or Match device, applied at once and remembered in the browser (other tabs follow). Call `initTheme()` in main.ts before mounting.
- **Footer** shows a Language dropdown (when the app has more than one language) and an Appearance dropdown. Turn them off with `languageSwitcher` / `themeSwitcher`.
- **Progress** `segmentLabels`: finished segments become "Back to step 1: Name" buttons that emit `select`. Slideover's steps use it, so you can press a finished step to go back.
- **Select**: the arrow no longer turns over when the Select sits inside something else that's open (e.g. the account menu).
- **Calendar**: the month and year buttons' names start with what they show ("June, choose month"), so voice control finds them (WCAG 2.5.3).
- **Tooltip** text is regular weight (Lato isn't shipped in medium).
- Disabled RadioGroup, CheckboxGroup, Checkbox, CardSelect and Calendar mark themselves `data-disabled`.
- Docs: a Rules page (which component to use and how to format things), updated Colours page, and dark mode in Getting started.
- Every story is checked with axe in light and dark mode (`pnpm test:a11y`), in CI on every pull request.
