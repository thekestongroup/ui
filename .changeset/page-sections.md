---
"@thekestongroup/ui": minor
---

Page sections, app accents and Guidelines.

- **PageSection**: one band of a page, its full width and as tall as its content. Pages are a stack of them (a PageHeader, a Table, an EmptyState, a Timeline…). Three widths (full, wide, narrow), four paddings (`sm` for app pages: sections 24px apart, like Cards; `lg` for marketing), optional heading with actions, and band backgrounds.
- **PageHero**: the top of a marketing or product page: headline, h1, description, actions, and a picture under or beside it.
- **Timeline**: things that happened, in order, with dots or icons coloured by meaning and relative times.
- **App accents**: new `accent`, `accent-contrast` and `accent-fg` tokens. Primary buttons, chosen controls (Checkbox, Radio, Switch, Calendar, CardSelect, Progress), the Sidebar's current page, the selected Tab and section headlines use them. Keston blue by default; each app sets its own colour on `:root` in its CSS.
- **Tabs**: hovering the chosen tab keeps its colour, and tab colours fade.
- **Every hover fades**: colour transitions added where they were missing (app launcher rows, table rows and sort headers, chart columns, CardSelect icons, profile links).
- **Corners, one rule**: surfaces 8px (toasts, notification cards and chart tooltips now match cards and menus), controls 4px (large Buttons now match the others).
- **Docs**: the Rules page is now **Guidelines** (also `GUIDELINES.md` in the repository), with spacing, corner and section rules and a component-by-component list of approved customisations; and a new **Patterns** section (page layouts, saving, confirm or undo, loading and errors, Slideover or page, filtering lists, feedback).
- **Account menu**: "Log out" is now "Sign out", matching Keston ID and Admin (the `log-out` event is unchanged).
- **Guidelines**: new rules from Apple's Human Interface Guidelines: forms (choices over typing, autocomplete, mark the smaller group, why we ask in personal products), words (one word per action), accessibility (44px touch targets, 200% zoom, 12px minimum text, increased contrast), and new sections on dialogs and panels, loading and state, settings, search and keyboard, help and onboarding, and accounts and privacy.
- **Slideover `unsavedChanges`**: while it's set, closing the panel (×, Escape, clicking outside, Cancel) asks "Discard changes?" with Keep editing and Discard first; Discard emits `discard`. Closing it yourself through `v-model:open` (after saving) doesn't ask.
- **44px touch targets**: on touch screens, Buttons, fields, Sidebar items, Tabs, SegmentedControls and menu, select and launcher rows grow to 44px; Checkbox, Radio, Switch and Chip's × get an invisible 44px hit area. New `touch-target` utility for anything small apps build.
- **Increased contrast**: with "Increase contrast" on (`prefers-contrast: more`), `text-ink/…` is full ink and `border-ink/…` and `divide-ink/…` are stronger, in the components and in apps.
- ConfirmDialog: after a click or tap, the focus ring on Cancel stays hidden until a key is pressed (Safari showed it, as it doesn't focus buttons on click). After a key, it shows as before.
