# @thekestongroup/ui

## 0.41.1

### Patch Changes

- e096642: SegmentedControl: choosing an option no longer submits the form it's in.
- e096642: Slideover: no error when the page opens it with `v-model:open` (in development it stopped the panel opening).

## 0.41.0

### Minor Changes

- ece008c: Header: smaller text. The title and anything in the header (like nav links) are now 14px rather than 16px, to match its buttons. The height is unchanged.

## 0.40.2

### Patch Changes

- 6a01bda: Keep the active sidebar item highlight, dividers, and border synchronized on the GPU compositor when collapsing or expanding the sidebar.

## 0.40.1

### Patch Changes

- 504143c: Use GPU-composited `translate3d` keyframes and layout containment on `Slideover`, replace `Sidebar`'s width transition with clip-path + border transform animation paired with a FLIP glide in `AppShell`, and avoid redundant `ResizeObserver` work in `PageHeader` and `AudioPlayer`.

## 0.40.0

### Minor Changes

- bf89a9f: Hide `AppLauncher` automatically when running inside an installed PWA standalone window (`hideInPwa` defaults to `true`), and export `isStandaloneDisplay` and `useStandalone`.

## 0.39.0

### Minor Changes

- 4ff2af2: Add Pink and Purple colour themes, show a "+ More" button next to the Light / Dark / System icons in Header and Footer, and add `AppearanceSlideover` for full mode and colour theme selection.

## 0.38.0

### Minor Changes

- 0f88478: Add shared full colour themes (`default`, `midnight`, `ocean`, `forest`, `sunset`, `rose`, `monochrome`), palette selection in `ThemeSwitcher`, and a built-in theme & palette picker in `Header`'s account menu.

## 0.37.0

### Minor Changes

- 76c8722: Live `@input` updates for Android on-screen keyboards in `Input`, `InputPassword`, and `InputTextArea`; reliable icon click/tap focus and symmetric icon padding in `FormField`; even mobile padding in `AudioPlayer`; bottom safe-area inset padding in `Sidebar` for phones with home bars; and shared `reloadOnStaleBuild` helper.

## 0.36.1

### Patch Changes

- 419f976: - Popovers, menus, drawers, Slideovers, toasts, ConfirmDialog and the other floating things are the header's colour (`surface-elevated` is now the same as `surface` in dark mode). What sits on them (`surface-raised`) is a step lighter, the old floating colour.
  - AppShell: the phone menu is the same colour as the header and the wide screen's sidebar (new token `surface-base`).
  - ContextMenu's drawer: a `quick-hint` slot under the quick row (given `openPanel`), e.g. "Double-tap a message to ❤️ Edit"; the `panel` slot gets `back`, to return to the items. Its quick squares and boxes of rows have the same corners as Buttons.
  - EmojiPicker: in a Drawer, its category buttons went one category early (Food showed Nature); positions are now measured on screen, so they land on their own category anywhere.
  - Corners are a step rounder: controls (Button, fields, Select, Chip, menu and Sidebar items) 6px, surfaces (Card, Alert, menus, popovers, dialogs, toasts) 12px, small marks (Checkbox) 4px, a Drawer's top 16px. Set once in the theme (`--radius`, `--radius-lg`, `--radius-sm`), so apps' own `rounded`, `rounded-lg` and `rounded-sm` follow.
  - Drawer: at its full height it stops a little short of the top of the screen (below the status bar), keeping its rounded top, so it's clearly still a drawer.
  - ContextMenu's drawer: a panel (e.g. an emoji picker) fills the drawer, at either height.
  - Toasts can be pressed while a drawer, dialog or Slideover is open (they were blocked, e.g. "Switch" to a new version), and pressing one doesn't close it.
  - EmojiPicker: the category buttons glide to their section rather than jumping.
  - Tabs: the line under the tabs runs the full width of the list (a little stronger), with the open tab's underline sitting on it. Part of the spec now, in the component's docs.
  - Tabs: `bleed`, for full-width tabs on a phone: the tab list runs past the page's padding (`--tabs-bleed`, 1rem by default) so its line goes edge to edge. `block` (the tabs share the width) is documented as the full-width option, with a FullWidth story.
  - Slideover: on a touch screen, swipe it back towards its edge to close it; it follows your finger (a third of the way, or a flick). AppShell's phone menu uses it.
  - ContextMenu: one inside another (e.g. a person's name inside a message) works: the innermost opens, for right-click and press and hold.
  - Tabs with no content of their own (a feed below them) leave no gap under the tabs.
  - Sidebar: a section with `bottom: true` sits at the bottom of the sidebar (e.g. profile and settings), however short the rest is.

## 0.36.0

### Minor Changes

- 122ef38: - ContextMenu: pressing and holding on a touch screen opens the same options in a Drawer from the bottom: the `quick` row as big squares, then the items. Right-click still opens the menu.
    - New props: `title` (the drawer's name), `quickHint` (a line under the quick row), and `canOpen(event)` (return false to not open, e.g. on a link).
    - New item options: `current` (ringed) and `onHold` (holding it in the drawer does this instead).
    - The `panel` slot gets `drawer`.
    - `touch: false` leaves press and hold alone.
  - AppShell: on a phone, swiping right from the screen's left edge opens the sidebar, and swiping left on it closes it.
  - ActionList rows, and Slideover headers on touch screens, can't be selected by pressing and holding.
  - Drawer: an action that moves focus elsewhere (e.g. into a message box) keeps it there when the drawer closes.
  - Menu and ContextMenu items can have `children`: a second level, beside it in the menu, or in the drawer's place with a back button. ActionList items can show their own arrow (`chevron`).
  - The ContextMenu drawer is as tall as what's in it.
  - Layers get lighter as they go up: popovers, menus, drawers, Slideovers and ConfirmDialog set `--color-surface` to the new, lighter `--color-surface-raised`, so lists and boxes on them are lighter than they are. Slideover is `surface-elevated` (it was `surface`).
  - Controls are no longer bigger on touch screens: Button, Select, fields, Tabs, Sidebar items, SegmentedControl, menu rows and the rest are the same size as with a mouse, like Discord. The invisible `touch-target` hit areas stay, and so does 16px text in fields (it stops iPhones zooming in).

## 0.35.0

### Minor Changes

- 46ff1c5: - Drawer: on a touch screen it can be dragged from anywhere on it, not just the handle (down once what's under the finger is scrolled to its top, up while it's at the lower height; `data-drawer-no-drag` opts a part out). Holding a finger on it no longer selects its text.
  - Emoji: iPhones and iPads use Apple's own emoji instead of Twemoji (`setNativeEmoji` and `nativeEmoji` to change or check it). The device's emoji under a Twemoji picture is hidden properly, so it no longer shows round the edges (e.g. a line at the left of ❤️).
  - AppShell and Header: the red dot on the menu button is the same red as the sidebar's red badges.
  - NotificationPane: tapping anywhere on a notification with an action (e.g. Open) does it, so it goes straight to what it's about.

## 0.34.0

### Minor Changes

- e91a945: - AudioPlayer: `v-model:trim` adds two handles to trim the start and end (the parts left out are dimmed and skipped); pressing play at the end starts again from the beginning; `play()` and `pause()` are exposed.
  - EmojiPicker: `autofocus` puts the cursor in the search box (not on touch screens), so typing searches; `gutter="md"` gives it 12px of space inside a popover with none, so its lines reach the popover's edges.
  - ContextMenu and Menu: an action that moves focus (e.g. into a message box) keeps it there when the menu closes. A ContextMenu `panel` (e.g. an emoji picker) reaches the menu's edges.
  - AppShell and Header: a red dot on the menu button (and the collapse button when collapsed) when a sidebar item has a red badge.
  - Picture: without a placeholder, the picture fades in as it loads.

## 0.33.0

### Minor Changes

- 7fc5eed: Twemoji for every emoji, everywhere: the theme now bundles a Twemoji colour font ("Keston Emoji", OFL) used only for emoji characters, so emoji in any text (buttons, titles, menus, notifications, tabs, inputs and placeholders) look the same as the `Emoji` and `EmojiText` pictures on every device. Letters, digits and symbols like arrows stay in Lato. Emoji newer than Twemoji 15 fall back to the system's.

## 0.32.0

### Minor Changes

- c7b8a3d: - `ContextMenu` (new): actions on right-click, opening at the pointer, looking like `Menu`. A row of quick choices at the top (`quick`, e.g. reactions drawn with Twemoji), `danger` items last after a line, and a `panel` slot shown in the menu's place (e.g. a full EmojiPicker after "Other emoji"). Doesn't open on touch screens unless `touch`.
  - `Drawer` (new): a panel from the bottom with a handle: drag it or tap it to switch between a lower height and the full height of the screen; dragged down, it closes. `:modal="false"` makes it a panel beside the page (no dimming or focus trap, only Escape closes it), e.g. emoji in place of a phone's keyboard.
  - `InputRichText`: emoji are drawn with Twemoji, as everywhere else (the value still has the emoji themselves). `plain` makes it a plain-text box, e.g. a chat's message box: no toolbar, the value is the text, `maxLength`, a `keydown` event before the editor's own (prevent Enter to send), and `selection()`, `setSelection()`, `replace()` and `caretRect()` for the app's own suggestions.
  - `EmojiPicker`: the search box's focus ring is no longer cut off at its sides; `flush` takes away the space at the sides of the search box, for a panel with its own padding.
  - `ActionList`, `Sidebar`, `TypingIndicator` and `ContextMenu` draw emoji in labels and names with Twemoji.
  - `InputRichText` no longer relies on Tiptap adding a `<style>` to the page (blocked by a Content-Security-Policy without inline styles): its spacing, wrapping and the separator ProseMirror puts between two emoji in a row are in its own classes. Two emoji in a row no longer break the line.
- 663bdb0: ImageCropper: choose the part of a picture to keep before uploading it. Drag the picture to move it, zoom with the slider, scroll or a pinch, and drag the crop box's corners and edges to crop. `aspect` locks the shape (1 for a square), and `overlay="circle"` shows how a round profile picture will look, with the corners outside the circle darkened a little. Works by keyboard and with screen readers. `v-model:crop` gives the crop in the picture's pixels, and `toBlob()` / `getCanvas()` the cropped picture; `cropImage()` and `canvasToBlob()` do the same outside the component.

### Patch Changes

- 549e7b4: AudioPlayer: a paused or finished recording lets go of its file, so it doesn't stay in the phone's lock screen or Control Centre as "now playing". Playing again carries on from where it was.

## 0.31.1

### Patch Changes

- ebb86ad: - ConfirmDialog, Slideover and Popover: no focus ring when they open, unless the last thing done was a key press. Before, one that opened on its own (e.g. a prompt a few seconds after launch) showed a ring on its first button.
  - Notification: on touch screens the × keeps its 44px touch area but sits where the smaller one does, level with the title (it was lower, and pushed in from the edge).

## 0.31.0

### Minor Changes

- be0fcc9: - `EmojiPicker`: `nav="bottom"` (categories along the bottom, bigger emoji) and `backspace` (a delete key), for a panel in place of a phone's keyboard, like Discord's app.
  - `SegmentedControl`: `block` fills the width, the options sharing it.
  - `ActionList`: `danger` on an item makes it red, e.g. Delete.
  - `Emoji` shows the device's own emoji until its Twemoji picture arrives (and keeps it if the picture can't load), so a slow connection never shows blank squares.
  - `commonEmoji`: the 165 most used emoji, for an app to keep on the device ahead of time.
- be0fcc9: Emoji that look the same on every device, like Discord:
  - `Emoji` and `EmojiText`: emoji drawn with Discord's Twemoji (@discordapp/twemoji); a message of only emoji is drawn big.
  - `EmojiPicker`: search by Discord's names (`:joy:`, `:rofl:`, `:thumbsup:` …) or other words, categories down the side, frequently used first, skin tones, and the hovered emoji's name along the bottom.
  - `loadEmoji`, `searchEmoji`, `emojiNamed`, `replaceEmojiNames` (":joy:" → 😂) and `splitEmoji`, for typing emoji by name.
  - `@thekestongroup/ui/vite-emoji`: a Vite plugin that serves the pictures at `/emoji/` and copies them into the build.

### Patch Changes

- bde787a: ConfirmDialog: the `footer` sits on the left, level with the buttons on the right (under them on narrow screens).

## 0.30.0

### Minor Changes

- 344c56f: ConfirmDialog: a `footer` slot under the buttons, for a quiet way out such as a "No, don't ask me again" link.

## 0.29.1

### Patch Changes

- b47aacd: AudioPlayer: the waveform fits a narrow space (neighbouring levels merge, keeping the loudest) instead of running under the time.

## 0.29.0

### Minor Changes

- 4f15ad6: AudioPlayer:
  - Someone else's progress: `markerListened` (their heard parts) shows as a light blue overlay, and `marker` is a blue line; your own stays the accent colour. While `markerPlaying`, it moves on by itself, so start / stop / jump events are enough; when one shows it guessed wrong, the line and their heard part slide to where they really are.
  - How much has downloaded shows in a darker grey, like a video player's buffer bar (long recordings stream as they play).
  - While it's loading the play button shows a spinner; pressing it stops loading.
- a8ac685: TypingIndicator: who's typing in a chat, like Discord. Three bouncing dots and "**Sam** is typing…" (bold names, up to three, then "Several people are typing…"), translatable, read out by screen readers, and it keeps its height when nobody's typing so the page doesn't jump.

## 0.28.0

### Minor Changes

- 2acb3de: AudioPlayer: a new component for voice messages and other short recordings, in place of the browser's own `<audio controls>`. Play / pause (with a spinner while it loads), a bar you can drag, click or move with the arrow keys, the time, and a 1× / 1.5× / 2× speed button. Only one plays at a time, it can show a waveform, and its words are translatable. It tracks which parts have been listened to (`v-model:listened`) and colours them in, so skipped parts stay grey, and `marker` shows someone else's position live (a friend listening).
- 2b591e6: New `Picture`: a picture that keeps its space and, while it loads, shows a very blurry version of itself (from a ThumbHash the server makes), which fades away as the picture arrives. While it's loading, a soft streak of light sweeps across now and then to show it's on its way (a gentle pulse with reduced motion). Leave out `src` to hold it back, with a button over the blur. Also exports `thumbHashToDataURL`.

### Patch Changes

- 120fec1: Account menu: the name sits level with the avatar when there's no email, Switch account and Sign out share the row equally, and its labels are translated (`ui.header.accountSettings`, `switchAccount`, `signOut`). Popover: opened with a mouse or finger, focus stays on the button that opened it (Tab still goes into the panel), so nothing in it shows a focus ring you didn't ask for; from the keyboard it's unchanged.
- 120fec1: Button: icon-only (`square`) buttons stay square on touch screens. The wider touch side padding of small and medium buttons was left on them, so they came out wider than tall; it's taken off again, leaving an even 44px square.

## 0.27.0

### Minor Changes

- 30faef0: ActionList: `inset`, for a list edge to edge inside a Card with `padding="none"`, like Table's `inset`: a line above the list and under every row, rows lined up with the card's title, notes in the middle of their row, then a little space.
  
  PageHeader: a `leading` slot, left of the title and description and as tall as both, e.g. for an app's icon.
  
  Table: `reorderable`, a drag handle at the start of each row to put rows in order, by mouse, pen, touch, or the up and down arrow keys (the new position is read out). The whole handle cell drags. While dragging, the row is lifted and follows the pointer and the rows it passes slide out of its way; on drop, rows glide into place (Escape cancels). Cell slots get `move(to)`, which moves a row the same way, lifted and slid, e.g. for a menu's "Move up". It reports `@reorder` (from, to); the new `moveItem(list, from, to)` applies it. No animation with reduced motion. "Loading…" is now translatable too.
  
  Menu: items can have a `hint`, shown in a tooltip on hover or focus and read out by screen readers, e.g. why a turned-off item is off ("This message is too old to edit").
  
  AppShell: the mobile menu's title bar shows the header's `logo` (or `lockup`) too, so it looks the same as the header.
  
  Slideover: a title with no description is centred on the close button, not at its top.
  
  Button: on touch screens, small and medium buttons (44px tall) widen their side padding to keep the same shape as on desktop: twice the space at the sides as above and below.

## 0.26.0

### Minor Changes

- ae121c7: Table: `@row-click` (row, index), for rows that do something in place, such as opening a Slideover, instead of going to a page with `rowLink`. A click anywhere on the row counts, the row highlights on hover, and the row-header cell is a real button for keyboard users. Buttons and links in other cells still work on their own. Rows with a `rowLink` follow the link.

## 0.25.0

### Minor Changes

- 4a7e824: ActionList: `disabledReason` on an item. The row looks disabled and can't be chosen, but can be hovered and focused to show why in a tooltip (and screen readers read it with the row). Keston ID's account chooser uses it for accounts an app doesn't accept.

## 0.24.0

### Minor Changes

- c9bc6ba: Page sections, app accents and Guidelines.
  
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

## 0.23.0

### Minor Changes

- 0bb1b6b: The app launcher shows each Keston app's icon: a rounded square in the app's colour with its mark in white (Keston ID, Keston Admin, Work, Utilities, Keston UI), clear on light and dark. "Design system" is listed as "Keston UI", with its new gold mark, which is also the docs site's and Storybook's logo and favicon.

## 0.22.0

### Minor Changes

- c650878: AppLauncher looks like a Select's list: 32px rows the full width of the panel, each app's own icon (Keston ID's and Admin's marks, with white versions in dark mode) and name, and a tick by the app you're in. `icon` can also be an image (`{ light, dark }`). Admin is listed as "Keston Admin".
- c650878: The theme is shared by every Keston app: ThemeSwitcher's choice is also kept in a cookie for the whole Keston domain (`.keston.co`), so picking Dark in one app makes the others dark too. Apps follow a change made elsewhere when their tab is looked at again. Each app still keeps it in localStorage, which is all there is on other hosts (e.g. localhost).

## 0.21.0

### Minor Changes

- e295525: Header account menu: 12px padding on every side of each section, and Switch account and Log out fill the bottom row, each growing from its own text width. New `user.organisationLogo` (an image, or `{ light, dark }`) shows the organisation's logo at the top of the menu instead of its name.
  
  Floating panels (Popover, Menu, Select, InputDate's calendar) and tooltips have 8px corners, like Cards and dialogs.

## 0.20.0

### Minor Changes

- 719b83e: ThemeSwitcher `appearance="icons"`: only the sun, moon and monitor, each named in a tooltip. The Footer uses it, so it's slimmer.
  
  SegmentedControl `iconOnly` names each option in a Tooltip (on hover and keyboard focus) instead of a `title`, and the chosen option is raised again when tooltips are on (it's styled from `aria-checked`).

## 0.19.0

### Minor Changes

- fcc8932: - **SegmentedControl** (new): one choice from two to four short options, as a row of tab-like buttons with optional icons (e.g. Light / Dark / System). A radio group: arrow keys move the choice. `size`, `iconOnly`, `hideLabel`.
  - **ThemeSwitcher** has `appearance="segmented"`, and the **Footer** uses it, so the footer is one slim row again.
  - **AppLauncher** takes `loginHint` (the signed-in email) and adds `?login_hint=` to the other apps' links, so they sign in as the same account without asking. AppShell passes its `user`'s email. Apps that don't sign in (`signsIn: false`) don't get it.
  - **Autofill**: a field the browser fills in is tinted as a whole, rounded corners and padding included, instead of a square behind the text; the text keeps Keston's colour in dark mode.
  - **Footer** links are now one word each: **Help**, **Privacy**, **Terms**.
  - **Header** takes the app's brand: `logo` (its icon, beside the name, sized to the text) or `lockup` (icon and name in one image), both inside the title link that goes home. Each can have a dark-mode version: `{ light, dark }`. AppShell passes them through `header`.

## 0.18.0

### Minor Changes

- b3d66b1: - **ActionList**: `appearance="plain"` (no box, a line under each row, lined up with the text around it), `chevron` to hide the arrows, and a `note` on each item for a short label at the top right (e.g. "Needs a code").
  - **Initials** leave out anything in brackets and leading punctuation: "Keston Admin (support)" is "KA", not "K(".
  - **InputRichText** has links: a Link button (and Ctrl/⌘+K) opens a panel for the address. Only https://, mailto: and tel: are allowed; links open in the same tab.

## 0.17.0

### Minor Changes

- 884b9a8: More shared pieces, and native tokens generated from the theme.
  
  - **ConfirmDialog**: "Are you sure?" before destructive actions. Focus starts on Cancel; a `danger` action; stays open with a spinner while the work runs.
  - **AsyncState**: loading, couldn't load (with Try again) and empty states around any content that loads data.
  - **ResultState**: the end of a task ("3 users added"), focusing its heading so the outcome is read out.
  - **Prose**: long-form text (privacy, terms, help) styled from plain HTML.
  - **Steps**: "Step 2 of 3 – Licences" under the segments, as in Slideover; with `v-model:step`, finished segments go back to their step.
  - Notifications' "Show more" pill uses the floating-panel colour.
  - **Native tokens**: `pnpm tokens` generates `tokens/tokens.json`, `KestonColors.swift` and `KestonColors.kt` from theme.css (light and dark, including mixed and see-through colours); CI fails if they're out of date.

### Patch Changes

- 884b9a8: Basic buttons in dark mode are now always a step lighter than what they sit on. They used the card colour, so inside a menu or popover (a step lighter than a card) they looked sunken. New `control`, `control-hover` and `control-pressed` tokens: white in light mode as before, a see-through white in dark.

## 0.16.0

### Minor Changes

- fc454ae: New components for things apps were building by hand.
  
  - **Alert**: a message that stays on the page (info, success, warning, error), as a card or a full-width banner under the Header.
  - **Collapsible**: a section that opens and closes ("Advanced options").
  - **FileUpload**: a button that opens the file picker, with `drop` for a drop area around it. Emits `select` with the files; filters dropped files by `accept`.
  - **ActionList**: a list of things to pick one of and go to (accounts, organisations), with slots for an Avatar, Badges and a second action.
  - **BarChart** and **LineChart**: charts with their numbers as a table, always there for screen readers and shown with "Show as table". New `chart-1` to `chart-8` colour tokens, checked for colour-blind separation in both modes.
  - Rules guide: one heading size per level, and when to use the new components.
- fc454ae: Theme choice, going back in steps, and accessibility checks.
  
  - **ThemeSwitcher**, `initTheme()` and `useTheme()`: Light, Dark or Match device, applied at once and remembered in the browser (other tabs follow). Call `initTheme()` in main.ts before mounting.
  - **Footer** shows a Language dropdown (when the app has more than one language) and an Appearance dropdown. Turn them off with `languageSwitcher` / `themeSwitcher`.
  - **Progress** `segmentLabels`: finished segments become "Back to step 1: Name" buttons that emit `select`. Slideover's steps use it, so you can press a finished step to go back.
  - **Select**: the arrow no longer turns over when the Select sits inside something else that's open (e.g. the account menu).
  - **Calendar**: the month and year buttons' names start with what they show ("June, choose month"), so voice control finds them (WCAG 2.5.3).
  - **Tooltip** text is regular weight (Lato isn't shipped in medium).
  - Disabled RadioGroup, CheckboxGroup, Checkbox, CardSelect and Calendar mark themselves `data-disabled`.
  - Docs: a Rules page (which component to use and how to format things), updated Colours page, and dark mode in Getting started.
  - Every story is checked with axe in light and dark mode (`pnpm test:a11y`), in CI on every pull request.

### Patch Changes

- fc454ae: Slideover steps: the "Step 2 of 4: …" line above the progress bar is gone; the header shows the segments, then the title with "Step 2 of 4 – Contact" under it. Changing step slides the step line, the page's content and the footer buttons together: the old page slides left and fades out, then the new one slides in from the right (the other way on Previous; a fade only with reduced motion). Focus on Next / Previous moves to the new step's matching button, and screen readers still hear "Step 2 of 4: …".

## 0.15.0

### Minor Changes

- eab316f: Dark mode, a lighter modern palette and consistent states.
  
  - **Dark mode**, opt-in per app: set `data-theme="light" | "dark" | "system"` on `<html>`. Every colour token holds both values with CSS `light-dark()`, and Tailwind's `dark:` variant follows the same switch.
  - **New colour tokens.** `ink` (text, icons, borders and tints; use with an opacity, e.g. `text-ink/65`, `border-ink/10`) replaces `black` in components. `black` / `white` now only mean colours that never change (white text on a fill, black text on yellow).
  - **Page and surfaces.** `background` is Tailwind neutral-100 (was `#e1e1e1`). `surface` is now white (cards, fields, header); it was `#ebebeb`, which is now `surface-muted`. `surface-elevated` is for floating panels. **Apps using `bg-surface` for a grey fill should switch to `bg-surface-muted`.**
  - **Text colours for dark mode:** `primary-fg`, `red-fg`, `green-fg`, `blue-fg`, `yellow-fg` for coloured text and icons, which pass 4.5:1 in both modes. `primary` is lighter in dark mode (sky-700).
  - **Softer look:** card, divider and button borders are 10% ink (was 15%), and cards, fields, basic buttons and card options have Tailwind's `shadow-xs`.
  - **Accessible field outlines:** text fields, code boxes, checkboxes and radios use 45% ink (3:1, WCAG 1.4.11).
  - **Consistent states** via `hover`, `pressed`, `selected`, `surface-hover` and `surface-pressed` tokens: hover 5%, pressed / open / selected / keyboard-highlighted 10%, everywhere.
  - **Menu and Select lists:** options run the full width of the panel and are square (the panel keeps its rounded corners), with no gaps between them.
  - **Even spacing in fields:** icons, chips and Select's arrow sit as far from the side of a field as from its top and bottom (icons 10px, chips 8px). Text stays 12px from the side.
  - Calendar: days outside the month are now readable (4.5:1; they were 2.4:1).

## 0.14.0

### Minor Changes

- 9a76f2c: AppShell now puts the app launcher at the far left of the header, to the left of the menu / sidebar toggle. The launcher's panel is now a simple list, one app per line with its icon then its name (the apps' `description` is no longer shown or part of `AppLauncherApp`). Header gets a `start` slot for this, and AppLauncher an `align` prop (which edge its panel lines up with).

## 0.13.1

### Patch Changes

- fd00d2c: The default footer links now go to thekestongroup.com (Help & support, Privacy Policy, Terms & Conditions), and the Footer spec shows build constants being read in `<script>` rather than in a template.

## 0.13.0

### Minor Changes

- a3a6d95: Add AppLauncher: a grid button in the header that opens a panel of the Keston apps (Keston ID, Admin, Work, Utilities, Design system), with the current app marked. AppShell gets a `launcher` prop to show it, and `kestonApps` lists the default apps.

## 0.12.0

### Minor Changes

- 16d218e: New Footer component for every app: Help & support, Privacy Policy and Terms & Conditions on the left, and the app's name, version and build with the copyright on the right. AppShell takes a `footer` prop to show it under the page. Also exports `kestonFooterLinks` (the default links) and `kestonGroupLinks` (the other Keston apps, to pass as `moreLinks`).

### Patch Changes

- f1d3981: Avatar: images now load lazily and reserve their space, so long lists of avatars no longer load off-screen pictures or shift the layout.
- f1d3981: Input: email fields no longer spellcheck by default, so browsers stop underlining addresses. Pass `spellcheck` to override.
- 589f61e: Docs: stat tiles and cards in a grid use the same 24px gap, in the specs and the Storybook examples.

## 0.11.1

### Patch Changes

- 0043b5c: Docs: releases now go through a "Release vX" pull request, which is merged to release.

## 0.11.0

### Minor Changes

- 8a11350: `StatTile` can be a link: give it an `href` (or `as`, e.g. `RouterLink`, with its `to`) and the whole tile is clickable. An arrow in the corner shows it, the border darkens on hover and the background on press, and keyboard focus gets the usual ring. Static tiles are unchanged. (A link tile doesn't show the `footer` slot.)
- 402c2ea: Header and AppShell: new `organisation` slot replaces the organisation heading at the top of the account menu (for example with a row that switches organisation), with a divider under it. The account menu is now `w-80`, so the Switch account and Log out buttons have the same 16px padding on both sides instead of overflowing on the right.

## 0.10.0

### Minor Changes

- 930aa30: New components: CardSelect (a choice from a few cards that never move when chosen), UnsavedChangesBar (slides up from the bottom with Discard and Save) and ChangeIndicator (`15 → 5` beside an edited setting).

## 0.9.2

### Patch Changes

- 12e5ebd: `Steps` and `Slideover` (with `steps`) now show "Step 2 of 3: Licences" above the progress bar instead of below it. `Checklist` has an `invalid` prop that turns the circles of items not done yet red (for a form submitted without meeting them).
  
  `Header`'s account menu shows the full name, email and organisation on hover (a `title`), since they're cut short when long.

## 0.9.1

### Patch Changes

- 614b101: `Table` with `rowLink`: in Safari (iPhone, iPad, Mac) tapping any row, or the header, opened the last row's link. Each cell now holds its own overlay instead of one stretched across the row, so a row's link only covers that row in every browser.

## 0.9.0

### Minor Changes

- b08ef75: Languages: components now take their words from vue-i18n, and there's a language switcher. **Breaking:** apps must install `vue-i18n` (11 or later) and set it up with `createKestonI18n` (see Guide → Languages); components throw without it. Text props such as `emptyText`, `finishLabel` and `removeLabel` still override the defaults. New components: `LanguageSwitcher`, `SettingsRow` (a setting's label and description beside its control), `CheckboxGroup` (several tick boxes under one question), `Steps` (a step header: segments plus "Step 2 of 3: Licences") and `InputTextArea` (plain multi-line text that grows with what's typed). `Switch` and `Checkbox` gain `hideLabel` (a hidden label leaves the box with a larger area to press). `Link` used as a button (`as="button"`) no longer submits the form it is in: pressing Enter in a field was triggering it.

### Patch Changes

- 2008b17: `Card` with `padding="none"`: the title row now has the same padding as the other sizes (24px from the sm breakpoint), so it lines up with neighbouring cards.
- 13461e7: `Table` gains `inset`, for a table under a title in a `Card` with `padding="none"`: the outer columns have 24px at the edges (from sm) and, below the last row (which keeps its line), enough space that the last row's text is as far from the edge as at the sides. Without it, tables are unchanged. The row lines still run edge to edge.
- b3b2ede: `Table` with `selectable`: pressing anywhere in a row's checkbox cell (its padding and the gap around the box, not only the box) ticks it, and the same for the "select all" header cell.

## 0.8.0

### Minor Changes

- 174cf50: Table: `selectable` adds a checkbox at the start of each row and "select all" in the header, for acting on several rows. `true` for every row, or a function saying which rows can be ticked; ticked rows' keys are in `v-model:selected`, and `rowLabel` names each box for screen readers. Clicking anywhere in a checkbox's cell ticks it, without opening a clickable row.
  
  Checkbox: `hideLabel` keeps the label for screen readers only.
  
  Card: with `padding="none"`, the title (and its actions) keep 16px of padding, like the footer, while the content still runs to the edges.

### Patch Changes

- 8e3c313: PageHeader: a toolbar that appears after the page has loaded (e.g. once its actions arrive) now moves actions in and out of its "⋯" menu as the page is resized, like one that's there from the start.

## 0.7.0

### Minor Changes

- b5417f0: PageHeader's toolbar: actions that don't fit move into a "⋯" Menu at its right-hand end, and come back as it widens. New `toolbar-start` and `toolbar-end` slots put something before or after the buttons, e.g. "2 users selected" (shown bold, spaced like a button, and announced when it changes).

## 0.6.0

### Minor Changes

- dd3995a: Add Menu: more actions behind an icon-only ghost "⋯" button, e.g. on each row of a table, built on Reka UI's DropdownMenu. Items run `onSelect` or are links (`href`, or `to` through `linkComponent`), with an optional icon; arrow keys move between them and Escape closes the menu.
  
  Add Tabs: sections of one page, one shown at a time, built on Reka UI's Tabs. Each tab's content goes in a slot named after its value; `v-model` is the open tab. The chosen tab is primary with a bar under it that slides between tabs.
  
  PageHeader: a `toolbar` of everyday actions under the title (e.g. Reset password, Block sign-in), as ghost buttons in a white bar like a Card, separate from the main action on the right.
  
  Input, InputNumber, InputDate, InputPassword, InputRichText and Select: `hideLabel` keeps the label (and helper) for screen readers only, for tables of fields with column headings.

## 0.5.0

### Minor Changes

- 6c7ddc6: Table rows can be clickable: `rowLink` gives each row a page to go to (with `linkComponent`, e.g. RouterLink). The row-header cell becomes a real link stretched over the row, so the row highlights on hover and a click anywhere on it opens the page, while buttons and links in other cells still work on their own. Header and AppShell get `titleTo`, which makes the app's name a link (e.g. to its dashboard), with hover and focus states.

## 0.4.0

### Minor Changes

- 970a2fd: Add EmptyState, for lists, tables and panels with nothing in them yet: an icon, a title, a description and optional actions, in two sizes. NotificationPane's "You're all caught up" and Table's empty row now use it.

### Patch Changes

- 1fc3386: AppShell: on narrow screens, the menu's title is on the left again (lined up with the menu items' icons), with the close button on the right, instead of both being centred.

## 0.3.0

### Minor Changes

- Rebuild Keston UI from scratch. All earlier 0.x components have been removed and replaced: this release breaks apps using 0.2, which is allowed before 1.0.
- Add Checkbox, RadioGroup, Switch, Calendar, Checklist and InfoTip, and export FormField. InputDate now uses Calendar, and field help icons use InfoTip.
- Add InputCode: a one-time code (authenticator app, email or text message) with one box per character, built on Reka UI's PinInput. Pasting or the phone's suggested code fills every box, and `complete` fires when the last one is filled.
- Add InputPassword: a password field with a Show / Hide button and a Caps Lock note. It hides the password again when its form is submitted.
- Add InputRichText: several lines of notes with bold, italic and underline, built on Tiptap. Its value is HTML.
- FormField and InputPassword: a `label-trailing` slot for something at the end of the label row, e.g. a "Forgot password?" link. It comes after the field in the Tab order.
- Add Link: an underlined text link in the colour and size of the text around it. `newTab` opens it in a new tab with a small external-page icon (`:icon="false"` hides it), and tells screen readers.
- Add Progress: a thin bar that fills up, splits into segments for steps, or sweeps when there's no telling how long something will take.
- Slideover: multi-step forms. Pass `steps` for a segment per step at the top, the step's name, and Cancel / Previous and Next / Finish at the bottom; `validateStep` checks each step before moving on, and `finish` fires after the last.
  Enter in a text field moves to the next step.
- Form fields use 16px text on touch screens, so iPhone no longer zooms in when one is tapped (pinch-zoom still works). Large Buttons have slightly rounder corners (6px); small and medium stay at 4px.

### Patch Changes

- InputDate: the first Enter fills in the full date the text means (e.g. "tmrw" or "26/1") instead of submitting the form; Enter again submits as usual.
