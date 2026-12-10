# Guidelines

Everything about building with Keston UI on one page: which component to use for each job, what you may change about it, and what you may not. It's for anyone building a Keston app, product page or tool, and for anyone reviewing one.

The aim is that every Keston page looks and behaves the same way. If two pages do the same job differently, one of them is breaking a rule here, or this page is missing one: add it (it lives in `GUIDELINES.md` in the Keston UI repository).

Whole flows (saving, deleting, loading, filtering…) are on the [Patterns](/patterns/) pages. Each component's full spec is on its own page under [Components](/components/app-shell).

The short version:

1. Build with Keston UI components. Don't hand-write HTML and CSS for something a component already does.
2. Use the theme's tokens for every colour, and Tailwind's scale for every size and space.
3. One look per job: the same kind of thing is always shown with the same component, in the same place, with the same words.
4. It has to work by keyboard, with a screen reader, on a phone, and in light and dark mode.
5. Change a component only in the ways this page approves ([Approved customisations](#approved-customisations), and each component in the [Component reference](#_21-component-reference)).
6. A page is a stack of sections: [PageSection](#_7-spacing-and-layout), one band after another, each the page's width.

### Staff tools and personal products

A few rules depend on who's using the page and why. Where a rule says so, it means:

- **Staff tools**: people doing their job for an organisation: Keston Admin, a school management system, Work. They know why the data is needed, use the tool every day, and value speed and density.
- **Personal products**: people acting for themselves: their Keston ID account, a parent or student app, sign-up, a marketing site. They may use it rarely, need more explanation, and are deciding whether to trust us with their data.

Every other rule applies to both. When a rule doesn't fit a case, follow its reason, not its wording, and say why in the pull request.

---

## 1. Components first

- **Use the component.** If Keston UI has a component for the job, use it, even if a plain `<button>`, `<select>` or `<input>` looks easier. Components carry the right sizes, states, focus ring, dark mode, translations and accessibility; hand-written HTML has to get all of them right again and usually doesn't.
- **Don't restyle components.** Use their props (`variant`, `size`, `padding`) and slots. A `class` on a component is for layout around it (width, margin, grid placement), not for changing its colours, borders, corners or text.
- **Missing something? Add it to the library.** If no component fits, build it in Keston UI with a spec (`specs/`), stories and a changeset, then use it in the app. Don't build a one-off in the app: the next app will build a slightly different one.
- **Copy the examples.** Storybook's *Examples* (App pages, Page sections, Form layout, Keston ID pages, School pages) are the reference for whole pages. Start from the nearest one.

### Approved customisations

Every component can be changed in these ways, and only these ways:

| You may | How |
|---|---|
| Use any prop or slot the component has | That's what they're for. Each component's approved props are in the [Component reference](#_21-component-reference). |
| Place it: width, max-width, grid or flex placement, alignment, order | `class` on the component, e.g. `w-full`, `max-w-sm`, `col-span-2`, `self-start`, `shrink-0`, `h-full` (to fill a grid cell) |
| Hide or show it by screen size | `class`, e.g. `max-sm:hidden` |
| Lay out a part of it in the same ways | its `ui` prop, e.g. `ui.title: 'line-clamp-2'`, `ui.container: 'max-w-4xl'` |
| Things a component's own docs invite | e.g. EmptyState's `ui.icon` to animate the icon, Spinner's text colour |
| Make something small you built easy to tap | the `touch-target` utility |

| You may not | Instead |
|---|---|
| Change colours, borders, corners, shadows, fonts, text sizes or padding through `class` or `ui` | Use a prop (`variant`, `color`, `size`, `padding`). If none does what you need, ask for one in Keston UI |
| Reach inside with selectors (`[&_button]:…`, `[&>div]:…`) or `!important` | Same |
| Copy a component's markup and change the copy | Same: a copy never gets the fixes |
| Wrap a component in a box to restyle it (a coloured `div` round a Card) | Use the component's own variants |
| Add margins round components to space them | Gaps on the parent (`flex flex-col gap-6`) or PageSection |
| Build your own version of a component in an app | Add it to Keston UI with a spec, stories and a changeset |

## 2. Which component to use

### Page structure

| You need | Use |
|---|---|
| A whole app page: header, sidebar, content, footer | `AppShell` (it places `Header`, `Sidebar` and `Footer` for you) |
| The bar across the top | `Header` (via AppShell). Account actions go in its account menu, never in the page |
| The app's main navigation | `Sidebar` (via AppShell) |
| Moving between Keston apps | `AppLauncher` (in the Header) |
| A band of the page: its full width, as tall as its content | `PageSection`. Every page is a stack of them |
| The top of an app page: title, breadcrumb, status, main actions | `PageHeader`, in the first section. Every app page has one |
| The top of a marketing or product page: big title, why, call to action | `PageHero`. Never in an app |
| Where this page sits | `Breadcrumb` (via PageHeader's `breadcrumb`) |
| The bottom of the page | `Footer` (via AppShell's `footer`). Never a custom footer |
| A group of related content on a page | `Card` |
| A setting with its explanation on the left and control on the right | `SettingsRow`, inside a Card |
| Splitting groups inside a card or menu | `Divider` |
| Switching between views of the same thing | `Tabs` |
| Options most people won't need, tucked away | `Collapsible` |

### Choosing and entering

| The person is… | Use | Not |
|---|---|---|
| Typing one line of text (name, email, search) | `Input` | a raw `<input>` |
| Typing a number with a sensible step (year group, quantity) | `InputNumber` | `Input type="number"` |
| Entering a date | `InputDate` (types or picks) | a raw date input, three dropdowns |
| Picking a date from a visible month | `Calendar` | |
| Entering a password | `InputPassword` | `Input type="password"` |
| Entering a one-time code | `InputCode` | |
| Writing several lines of plain text | `InputTextArea` | |
| Writing notes that need bold or italic | `InputRichText` | |
| Choosing one of 2–5 options that should all be visible | `RadioGroup` | Select |
| Choosing one of 2–5 options that each need a sentence of explanation | `CardSelect` | RadioGroup with long labels |
| Choosing one of about 6–30 options | `Select` | RadioGroup |
| Choosing from a long list (10+) | `Select` with `searchable` | |
| Choosing several from a list | `Select` with `multiple` (chosen ones show as Chips) | |
| Choosing several of 2–6 options that should all be visible | `CheckboxGroup` | Select `multiple` |
| Answering one yes / no question that's saved with the form | `Checkbox` | Switch |
| Turning a setting on or off straight away, with no Save | `Switch` | Checkbox |
| Choosing files to upload | `FileUpload` (add `drop` for a drop area) | a raw `<input type="file">` |
| Choosing the part of a picture to keep, e.g. a profile picture | `ImageCropper` (`aspect` 1 and `overlay="circle"` for a profile picture) | uploading the whole picture and cropping it with CSS |
| Choosing the language | `LanguageSwitcher` (already in the Footer) | |
| Choosing light / dark / device | `ThemeSwitcher` (already in the Footer) | |

### Acting

| You need | Use |
|---|---|
| Any action: Save, Cancel, Export, Delete, open a panel | `Button` |
| Going to another page or site, in a sentence or list | `Link` |
| A few actions on one row or record, out of the way | `Menu` (the ⋯ button) |
| The same actions on right-click, e.g. on a message | `ContextMenu`, as well as a Menu or hover bar (never the only way) |
| Picking one thing to go to: an account, an organisation | `ActionList` |
| "Are you sure?" before deleting, leaving or removing access | `ConfirmDialog` |
| Editing or adding something without leaving the page | `Slideover` |
| A panel from the bottom on a phone, people can drag taller (a sheet; emoji in place of the keyboard) | `Drawer` (`:modal="false"` beside the page) |
| A form in several steps | `Slideover` with `steps` (or `Steps` on a page you drive yourself) |
| Saving a page of settings that people edit freely | `UnsavedChangesBar` |

### Showing information

| You're showing… | Use |
|---|---|
| Rows of records people scan and sort | `Table` |
| Amounts compared across days or groups | `BarChart` |
| Change over time | `LineChart` |
| Labelled values about one thing (a record's details, a summary, answers to check) | `SummaryList` |
| One number that matters, with its change | `StatTile` |
| A status, count or category next to something | `Badge` |
| Things someone has chosen or entered | `Chip` |
| Steps towards something, ticked off | `Checklist` |
| Where someone is in a set of steps | `Steps` (or Slideover's built-in progress) |
| How far along something is | `Progress` |
| That something's loading, inline | `Spinner` (or a Button's `status="loading"`) |
| A recording to play, such as a voice message | `AudioPlayer`. Never the browser's own `<audio controls>` |
| A person | `Avatar`; several people: `AvatarGroup` |
| A time ("3 hours ago") | `RelativeTime` |
| Things that happened, in order: history, an incident's updates, a changelog | `Timeline` |
| Someone's age | `Age` |
| An old and new value of an edited setting | `ChangeIndicator` |
| An empty list, table or panel | `EmptyState`. Never a blank space or a bare "No data" |
| Loading, couldn't load, or nothing there yet | `AsyncState` around the content |
| The end of a task: "3 users added", "Nobody was added" | `ResultState` |
| Long text: privacy, terms, help articles | `Prose` |

### Telling people things

| You need | Use |
|---|---|
| Something happened ("Saved", "Invite sent") | A toast `Notification` |
| Something people need to know on this page: a problem, a warning, a lasting success | `Alert` |
| Something about the whole app (a support session, an incident) | `Alert` with `appearance="banner"`, under the Header |
| A list of past notifications | The Header's bell (`Notification` pane) |
| A short explanation most people won't need, beside a label | `InfoTip`, or the field's `helperPlacement="icon"` |
| The exact value behind a short one, or the name of an icon button | `Tooltip` |
| Extra content or controls tied to one element (a filter, a profile card) | `Popover` |
| A field's error | The field's `errorText` (shown under it in red) |

Tooltips never hold anything people need to do the task, or anything clickable: they don't open on touch screens.

## 3. Buttons

- **Variants by job, not by looks.**
  - `primary`: the main action of an area (Save, Continue, Add student). **One per area**: per card, panel, dialog or page header.
  - `basic`: every other action (Cancel, Export, Edit).
  - `ghost`: low-emphasis and icon-only actions: toolbar icons, × on panels, ⋯ menus.
  - `danger`: destroys something (Delete, Remove). Ask first with a `ConfirmDialog`, and say what will be lost.
- **Order.** The main action goes last (on the right); Cancel / Back go first (on the left). In a footer, the primary is on the right edge. Never two primaries side by side.
- **Labels are verbs** naming what happens: "Save changes", "Add student", "Delete 3 applications". Never "OK", "Yes", "Submit" or "Click here". Sentence case.
- **Icon-only buttons** are `square` and nearly always `ghost`, with an `aria-label` that says what they do ("Close", "More actions for Jo Bloggs"), and the same words in a Tooltip where it helps.
- **Sizes.** `md` almost everywhere. `sm` in dense places (table rows, toolbars, small cards). `lg` only for one big call to action on a sparse page (sign-in).
- **Busy and done.** Use `status` (`loading`, `success`, `error`) with `v-model:status`; don't swap in your own spinner or disable the button while saving.
- **Disabled** only when the reason is obvious from what's around it. If it isn't, leave the button on and explain the problem when it's pressed.
- **Buttons do, links go.** A `Button` changes something on this page; a `Link` takes you somewhere. Don't style one as the other.

## 4. Forms

- **Every field has a visible label** above it (the component's `label`). Placeholders are examples ("e.g. 11Y/En2"), never the label. Use `hideLabel` only where the context names the field for sighted people (a search box with a search icon in a toolbar); the label is still read out.
- **Helper text** goes under the label: format hints, why we're asking. Keep it to a sentence. Rarely-needed explanations go behind the `?` (`helperPlacement="icon"`).
- **Errors** use the field's `errorText`: under the field, in red, saying how to fix it ("Enter a date of birth, e.g. 26/01/2009"), not just what's wrong ("Invalid"). Check a field when someone leaves it or presses Save / Next, not on every keystroke.
- **Layout.** One column. Fields stack with `gap-4`; related short fields (first and last name) can sit side by side on wide screens and stack on phones. Field widths should hint at the answer (a postcode field is short), but never wider than the card.
- **Saving.**
  - A form you fill in and send: a primary Save / Submit at the bottom, Cancel beside it.
  - A page of settings: edits are held and the `UnsavedChangesBar` offers Discard / Save.
  - A Switch applies at once, with no Save.
  - A Slideover edits one thing: Cancel and Save in its footer.
- **Choices over typing.** If the answer is one of a known set, offer the set (Select, RadioGroup, CardSelect), don't make people type it.
- **Don't ask for what we already know.** Prefill from the account, the organisation or the last answer, and give every field its browser `autocomplete` value (`name`, `email`, `username`, `new-password`, `one-time-code`, `bday`, `postal-code`…) so browsers and password managers fill it.
- **Accept pasting and dropping for bulk.** Anything people would otherwise type one by one (emails, a class list) takes a pasted column or a dropped spreadsheet.
- **Mark the smaller group.** If most fields are required, mark the optional ones "(optional)"; if most are optional, mark the required ones. Never both, never only an asterisk.
- **Say why we ask: in personal products.** A field asking for personal data (date of birth, phone, address) says in its helper text what it's used for ("So we can tell you if someone else signs in"). In staff tools the reason is part of the job (a student's date of birth in a school system), so don't explain it; only explain a field whose reason isn't obvious, or special-category data (health, ethnicity, religion), e.g. "Needed for the school census".
- **Passwords:** never prefilled or shown back, never in a URL, never limited to a short maximum length. Offer passkeys first where they're available.
- **Multi-step forms** use Slideover's `steps` with `validateStep`. One topic per step; the last step is "Check and add" with a SummaryList of the answers.
- **Don't** put a field's control and its label in different components, build fields from `FormField` yourself when a ready-made field exists, or use a raw `<select>` / `<input>`.

## 5. Colour

Full details on [Colours](/guide/colours).

- **Only tokens.** `text-ink`, `text-ink/65`, `border-ink/10`, `bg-surface`, `bg-primary`, `text-red-fg`… Never hex, `rgb()`, or Tailwind's palette (`gray-500`, `slate-200`, `blue-600`). Never `text-black` / `bg-white` for ordinary text and surfaces: they don't change in dark mode.
- **Text:** `text-ink` for content, `text-ink/65` for secondary text, `text-ink/55` for placeholders only. No other opacities for text: they fail contrast.
- **Lines:** `border-ink/10` for cards, dividers, tables and buttons; `border-ink/45` for the outline of anything you type in or tick.
- **Backgrounds:** the page is `bg-background`; cards and panels `bg-surface`; floating things `bg-surface-elevated`; a solid grey box `bg-surface-muted`.
- **Coloured text and icons** use `-fg` tokens (`text-red-fg`, `text-green-fg`), never the fill colour (`text-red`).
- **Charts use the chart palette** (`chart-1` to `chart-8`, through BarChart and LineChart's series), in order. Not the brand or status colours: they're too dark, or too close together, for colour-blind readers.
- **Status colours mean status.** Red is errors and destructive actions, green success, yellow warnings, blue information. Don't use them for decoration or brand.
- **Never colour alone.** A status also has a word or icon (a red Badge says "Overdue"; an error has text).
- **States** come from the theme: `bg-hover`, `bg-pressed`, `bg-selected`, `bg-surface-hover`, `opacity-40` for disabled. Don't invent a different hover.
- **App accents.** Each app has its own colour, its app icon's, and sets it itself: Keston UI only provides the tokens, Keston blue by default. The accent is the app's interactive colour: primary buttons, chosen controls (Checkbox, Radio, Switch, Calendar days, CardSelect, Progress), the Sidebar's current page, the selected Tab, PageSection and PageHero headlines, and (if the app sets it) the focus ring. Everything else (text, surfaces, status colours, Badges, links in text, charts) is the same in every app, so the apps still look like one family.
  - Set it in the app's main CSS, after Keston UI's theme:

    ```css
    :root {
      --color-accent: light-dark(#6b3fe0, #7650ea);    /* fills: primary buttons, chosen controls */
      --color-accent-contrast: #ffffff;                /* text and icons on the fill */
      --color-accent-fg: light-dark(#6b3fe0, #b7a0ff); /* text and icons on the page */
      --color-focus: var(--color-accent-fg);           /* optional */
    }
    ```
  - Contrast, in light and dark: `accent-contrast` on `accent` 4.5:1 (use black on a pale colour like gold); `accent-fg` on `background` and `surface` 4.5:1 (a deeper shade in light mode if the colour is pale, a lighter one in dark mode).
  - Use `bg-accent` / `text-accent-fg` only through components, or for "where you are" and headlines. Never for status, links in text or charts.

## 6. Type

Full details on [Typography](/guide/typography).

- **Lato, regular (`font-normal`) and bold (`font-bold`) only.** No `font-medium`, `font-semibold` or `font-light`: the font isn't shipped in those weights, so the browser fakes them.
- **Sizes:** `text-xs` (12px) helper text and captions; `text-sm` (14px) most interface text; `text-base` (16px) body text and card titles; `text-lg` (18px) panel titles; `text-2xl` (24px) page titles. Bigger only for StatTile figures.
- **Headings, one size per level, everywhere:**

  | Level | What | Size | How |
  |---|---|---|---|
  | `h1` | The page title | `text-2xl font-bold` | PageHeader's `title`. Never written by hand |
  | `h1` | A marketing page's title | `text-4xl`, `text-5xl` from sm | PageHero's `title` |
  | `h2` | A section's heading ("Recent activity") | `text-xl font-bold` (`text-3xl`–`4xl` on marketing pages) | PageSection's `title`. Cards in it take `headingLevel="3"` |
  | `h2` | A card (when not in a group) | `text-base font-bold` | Card's `title` (and `description`). Not an `<h2>` inside the Card |
  | `h3` | A card in a group | `text-base font-bold` | Card's `title` with `headingLevel="3"` |
  | `h3` / `h4` | A group inside a card | `text-sm font-bold` | Written by hand, one level below the card's |
  | Panel | A Slideover's title | `text-lg font-bold` | Slideover's `title` |

  The level follows the page's outline, not the look you want: if a heading should look bigger, it's probably a Card of its own.
- **Bold** for headings, names and totals. Not for whole sentences or for emphasis in body text (rephrase instead).
- **Numbers** that line up in columns use `tabular-nums`. Codes, IDs and hashes use `font-mono`.
- **No all-caps** except the tiny group labels components already use (e.g. a Select group heading). Never underline anything that isn't a link.

## 7. Spacing and layout

### The spacing scale

Tailwind's scale only. No arbitrary values (`p-[13px]`, `mt-[7px]`) unless matching something outside our control. Five steps cover nearly everything:

| Space | Class | Between |
|---|---|---|
| 4px | `gap-1` | a label and its value, lines of a title and description |
| 8px | `gap-2` | buttons in a row, an icon and its text, chips |
| 16px | `gap-4` | fields in a form, items in a card, the page edge on phones |
| 24px | `gap-6` | cards, sections in an app, the page edge on wider screens |
| 48–96px | PageSection `padding` | bands of a marketing page |

- **Gaps, not margins.** Lay out with `flex` / `grid` and `gap-*`. A margin is only for nudging something to line up with an edge (e.g. `-ml-2.5` on a ghost icon button).
- **Inside a component, the component decides.** Cards pad themselves (16px on phones, 24px wider); a field's label gap, a button's padding and a toast's spacing are fixed. Don't add padding inside a Card's body.

### Pages are a stack of sections

Every page, in an app or on a marketing site, is a stack of `PageSection`s: bands the page's full width, as tall as their content, one after another. A section holds one thing: the PageHeader, a Table, a row of Cards, an EmptyState, a Timeline, a call to action.

```vue
<!-- An app page -->
<PageSection padding="sm" as="div"><PageHeader title="Users" /></PageSection>
<PageSection padding="sm" as="div"><Card padding="none"><Table … /></Card></PageSection>
<PageSection padding="sm" title="Recent activity"><Card><Timeline … /></Card></PageSection>

<!-- A marketing page -->
<PageHero title="…" />
<PageSection padding="lg" background="surface" title="Built for schools">…</PageSection>
<PageSection padding="lg" align="center" background="muted" title="Ready when you are">…</PageSection>
```

- **App pages use `padding="sm"`.** Sections are then 24px apart (16px on phones), like Cards, and the first and last are the page's padding from its edges. AppShell doesn't pad `<main>`; the sections do.
- **Marketing pages use `padding="lg"`** (64px, 96px from sm), and `background` to tell bands apart: alternate `none` and `surface`, and use `muted` for the last call to action.
- **Width, by kind of content**, with the section's `width`:
  - `full`: tables of many records, dashboards.
  - `wide` (72rem): most pages, marketing bands, a record's details.
  - `narrow` (48rem): forms, settings, reading.

  Use the same width for every section on a page, except a marketing page's text-only bands, which can be narrow.
- **Headings.** A section's `title` is its h2. Sections inside it, or Cards inside a titled section, take `headingLevel` 3.
- **Phones first.** Every page works at 360px wide. Rows of buttons wrap; side-by-side fields stack; tables scroll sideways inside their Card, never the whole page.

## 8. Corners, borders and shadows

### Corners

Four sizes, one per kind of thing. The components already follow this; anything you build in Keston UI must too.

| Kind | Radius | Class | What |
|---|---|---|---|
| Surfaces | 8px | `rounded-lg` | Cards, Alerts, menus, popovers, select lists, dialogs, Slideover's floating panel, tooltips, toasts, StatTiles, ActionList boxes, FileUpload's drop area, screenshots in a PageHero |
| Controls | 4px | `rounded` | Buttons (every size), fields, Select triggers, Chips, Sidebar items, Calendar days, the hover background behind links and tabs |
| Small marks | 2px | `rounded-sm` | Checkboxes, the focus ring round inline text, chart bars, tiny tags (Age) |
| Pills and circles | round | `rounded-full` | Badges, Switches, Avatars, radio buttons, Progress, unread dots, the toasts' "more" pill |

- **Nested corners:** something inside a surface with a gap round it takes the surface's radius minus the gap (SegmentedControl: an 8px track with 2px padding, so 6px segments).
- **Flush is square.** Rows that run edge to edge inside a surface (menu and select options, table rows) are square; the surface's corners clip them.
- **Never round things more** to make them "softer", or less to make them "sharper". Never `rounded-xl` or bigger, except the 28px corner of an app icon.

### Borders

- 1px `border-ink/10` for surfaces, dividers and tables; 1px `border-ink/45` round anything you type in or tick.
- No thicker borders except the inset line on a chosen CardSelect, and FileUpload's dashed drop area.

### Shadows

| Shadow | For |
|---|---|
| `shadow-xs` | Things resting on the page: cards, fields, basic buttons |
| `shadow-md` | Floating panels: popovers, menus, select lists, chart tooltips |
| `shadow-lg` | Tooltips, toasts, dialogs |

Nothing else. No coloured shadows, no glows.

## 9. Icons

- **Lucide only** (`@lucide/vue`). No emoji, icon fonts or other sets.
- **Size comes from the component** (a Button sizes its icon). On your own: `size-4` beside `text-sm`, `size-5` beside `text-base`.
- **Decorative icons** next to words get `aria-hidden="true"`. An icon on its own needs a name (an icon-only Button's `aria-label`).
- **One icon, one meaning** across apps. For example, `Trash2` is delete, `Pencil` edit, `Plus` add, `X` close, `Ellipsis` more actions, `ChevronRight` go into.

## 10. Words

- **Sentence case** everywhere: titles, buttons, labels, menu items. "Add a student", not "Add A Student".
- **British English:** colour, organisation, enrol, licence (noun).
- **Plain and short.** Say what happens ("Delete 3 applications?"), name things the way schools do, and drop "please", "successfully" and "simply".
- **Talk to the person:** "Your password", "You can't undo this". Not "the user".
- **Every word goes through vue-i18n.** No hard-coded text in components; apps keep theirs in locale files.
- **Dates and times** through the library's helpers and `RelativeTime` / `Age`: "26 January 2026", "3 hours ago". Not "1/26/26".
- **Empty, loading and error states** always say what's going on and what to do next.
- **One word per action, everywhere.** The same action has the same word in every app, and different actions never share one:

  | Word | Means | Not |
  |---|---|---|
  | Add | Put an existing thing somewhere (add a user to a group) or make a new record in a list (add a student) | Create, New (except "New group" as a short button) |
  | Remove | Take something out of somewhere; it still exists (remove from group, remove access) | Delete |
  | Delete | Gone for good | Remove |
  | Edit | Change a thing's details | Modify, Update |
  | Save | Keep changes | Submit, Apply, OK |
  | Cancel | Stop without changing anything | Close (for forms), No |
  | Close | Put away something you were only looking at | Cancel, Dismiss |
  | Done | Finish a task that's already saved | OK |
  | Turn on / Turn off | A setting | Enable / Disable (except an account: "Disable account") |
  | Sign in / Sign out | Accounts | Log in / Log out, Login |
- **Tooltips explain, they don't repeat.** A Tooltip on a button says what it does or why it's off, not its name again; an icon-only button's Tooltip is its name, because there's nothing visible to repeat.
- **Help doesn't explain the obvious.** Don't write help for how a Select or a Table works; write it for what's particular to Keston (what a licence is, what happens when an account is disabled).

## 11. Motion

- **Every colour change fades.** Anything whose colour, background, border, outline or opacity changes on hover, press, focus or selection gets Tailwind's default `transition` (or `transition-colors` when only colours change): 150ms, ease in and out. Nothing snaps. The components already do this; anything you build in Keston UI must too. Don't set your own duration for a colour change.
- **Durations:** 150ms for fades and small state changes; 200–300ms for things moving in (panels, steps); never more than 300ms for interface motion.
- **Easing:** `ease-out` coming in, `ease-in` going out.
- **Things that move together move as one**, e.g. a multi-step form's step line, content and buttons slide as one page.
- **Respect reduced motion:** with `motion-reduce`, slides become fades and spinners pulse. The components do this; anything you animate yourself must too.
- **No motion for decoration.** Animation explains a change (where something came from or went); it doesn't decorate.

## 12. Accessibility

Keston pages meet WCAG 2.2 AA. The components do most of the work; these are the parts you can still break:

- **Contrast:** text 4.5:1 (3:1 for large text); field outlines and icons that carry meaning 3:1. Using the tokens as above passes in both modes.
- **Names:** every control has a name, and the name includes its visible text (a button showing "June" is named "June, choose month", not just "Choose month"), so voice control works.
- **Keyboard:** everything works with Tab, Shift+Tab, Enter, Space, Escape and the arrow keys. Focus is always visible (the focus ring) and never lost: when something disappears, focus moves somewhere sensible.
- **Targets** are at least 24×24px everywhere, and **44×44px on touch screens** (`pointer: coarse`) for anything people press often: buttons, Sidebar items, rows' Menus, Checkboxes and their labels. The space between targets counts as much as their size: two small buttons need at least 8px between them. Exception: dense tables in staff tools on desktop. Keston UI does this: on touch screens Buttons, fields, Sidebar items, Tabs, SegmentedControls and menu and list rows grow to 44px, and Checkbox, Radio, Switch and Chip's × keep their look with an invisible 44px hit area. For anything small you build that people tap, add the `touch-target` utility (or `pointer-coarse:min-h-11` if it can grow).
- **Text zoom:** every page works at 200% browser zoom and with the browser's text size turned up: nothing cut off or overlapping, no fixed heights on anything with text, sizes in `rem` (Tailwind's defaults are). Check a page at 200% before shipping it.
- **Smallest text is 12px** (`text-xs`), and only for helper text, captions and dates. Never smaller, never for anything people must read to finish the task.
- **Increased contrast:** with the browser's or system's "increase contrast" on (`prefers-contrast: more`), borders are stronger and secondary text is full `text-ink`; in Windows high contrast (`forced-colors`), every control still has a visible outline and focus ring. Keston UI does both: the theme turns `text-ink/…` to full ink and strengthens `border-ink/…` and `divide-ink/…` everywhere (yours too, as long as you use those classes), and each component keeps its outline in high contrast. Check anything you build that uses other faded colours.
- **Structure:** one `<h1>` per page (PageHeader's title), headings in order, landmarks from AppShell (`header`, `nav`, `main`, `footer`).
- **Don't hide things only visually** that matter (use `sr-only` text where an icon carries meaning) and don't hide from screen readers what sighted people need.
- **Announce changes** that happen away from focus with the components' live regions (toasts, Button status, Slideover steps).
- **Test it:** `pnpm test:a11y` checks every story with axe in light and dark mode, and runs in CI on every pull request. A new component isn't done until its stories pass.

## 13. Light and dark mode

- **Every app supports both.** Put `data-theme="system"` on `<html>` and call `initTheme()` in `main.ts`. People choose in the Footer (or the account menu); it's remembered.
- **Build with tokens and it just works.** If something looks wrong in dark mode, a token is missing; fix the class, don't add a `dark:` override. `dark:` is only for the rare value a token can't express.
- **Things that stay light:** paper (document previews), QR codes, printed pages. Use `bg-white` / `text-black` for exactly these.
- **Check both** before shipping: Storybook's Theme toolbar, or your device setting.

## 14. Dialogs and panels

- **A dialog interrupts, so it must be worth it.** Only ConfirmDialog exists, and it's only for confirming something that can't be undone (see [Confirm or undo](/patterns/confirm-or-undo)). Never a dialog just to tell people something (a toast or an Alert), and never one that opens by itself when a page loads.
- **At most three buttons**, and usually two. The safe one sits on the left and the action on the right, named for what happens.
- **Focus starts on the safe button**, never on the action and never on the dialog itself, so pressing Enter or Space straight away can't delete anything. Screen readers still read the title and description first. (Only a dialog with long content, like Slideover, focuses the panel.) ConfirmDialog does this for you.
- **Call the safe button Cancel**, unless the action is itself a cancel or a discard: then name what it keeps ("Keep editing", "Keep subscription"), so there aren't two buttons that both sound like "stop".
- **Escape always closes** a dialog, Slideover, Popover or Menu, as Cancel would, and focus goes back to what opened it.
- **One at a time.** Never a dialog on a Slideover on a Slideover. Close one before opening another, or make it a page.
- **Don't lose people's work.** Closing a Slideover with unsaved edits (×, Escape, clicking outside, Cancel) asks first: "Discard changes?" with Keep editing and Discard. A Slideover with nothing changed closes straight away. Slideover does this for you: pass `unsaved-changes` while there are edits, and put them back on `@discard`. Closing it yourself through `v-model:open` after saving doesn't ask.
- **Short and obvious.** A Slideover holds one task with a clear title ("Add a user", not "User"), finishes in a minute, and always has a visible way out.

## 15. Loading and state

- **Show something at once.** The Header, Sidebar and PageHeader appear immediately; only the sections waiting for data show they're loading, where their content will be. Never a whole page that's only a spinner.
- **Keep the rest usable.** While one part loads or saves, people can still use the rest of the page. Only the part that's busy is busy (a Button's `status`, a Table's `loading`).
- **Say how long when you know.** Long jobs with a known size (importing 600 users) show real progress ("140 of 600", `Progress` with a value); unknown ones show a Spinner, and after about 10 seconds a line saying it's still working.
- **Pick up where people left off.** What people are looking at is kept, so Back, reloading and sharing a link all come back to the same view:
  - in the URL: the organisation, the open tab, search, filters, sort and page;
  - remembered in the browser: the Sidebar collapsed or not, the last organisation used, table column choices.

  Never kept: anything half-typed in a form after it's closed, or anything sensitive.

## 16. Settings

- **Good defaults first.** Every setting starts at what's best for most people. A new setting needs a reason: if one value is right for almost everyone, it isn't a setting.
- **Fewer settings.** Each one is something to understand and support. Prefer one setting with clear options over several that interact.
- **Settings for a task live with the task.** Options people change while doing something (a table's columns, a list's sort) are on that page, not on a Settings page. Settings pages are for things changed rarely.
- **Follow the device until people choose.** Theme and language start from the device or browser (`system`); a Keston setting only overrides it once someone picks. Don't build another version of a setting the browser or device already has.
- **Don't ask for setup we can work out.** Use the organisation's domain, the browser's language and time zone, rather than asking.

## 17. Search and keyboard

- **One place to search everything.** Each app has one search, always in the same place, that finds anything in it (people, groups, apps, pages). It says what it's searching ("Search Keston School"), suggests as people type, and keeps recent searches only in this browser.
- **Lists have their own search** for the list in front of people (see [Filtering lists](/patterns/filtering-lists)); the app's search is for jumping anywhere.
- **Don't take the browser's shortcuts.** Never override what browsers use (⌘F find, ⌘L address bar, ⌘R reload, ⌘T, ⌘W, ⌘P, ⌘S on pages without a Save, the arrow keys while typing). The one exception everyone expects: ⌘K / Ctrl+K opens the app's search.
- **Shortcuts only for frequent actions,** never for anything destructive, and always shown where the action is: in its Tooltip and Menu item, with `aria-keyshortcuts`. Modifiers in the standard order: ⌃ ⌥ ⇧ ⌘ (Ctrl, Alt, Shift on Windows).
- **Everything works without the shortcut**: it's a quicker way, never the only way.

## 18. Help and onboarding

- **Teach where it's used.** Short help sits beside the thing it explains (helper text, an InfoTip, an EmptyState's description), not in a tour or a welcome slideshow.
- **Let people start straight away.** Ask only for what's needed to begin; everything else (a profile picture, preferences, inviting colleagues) can wait, and the app can suggest it later, once, where it's relevant.
- **Ask for permission when it's needed**, not when the app opens: notifications when someone turns on a notification, location when they use something that needs it, each with a line saying why.
- **Empty is a chance to teach.** A first-time empty list says what goes there and offers the first step.
- **No legal text in the way.** Terms and privacy are agreed to once, on their own page, in plain words with links to the full text.

## 19. Accounts and privacy

- **Ask only for the data we need**, and keep it only as long as we need it. If a field isn't used, remove it.
- **Explain why in personal products** (see [Forms](#_4-forms)); in staff tools only when the reason isn't obvious or the data is special-category.
- **Show what's happening with people's data.** People can see where they're signed in and sign out of each, see which apps have access and remove them, and download their data.
- **Deleting is easy to find and clear about time.** Deleting an account or an organisation is on its settings page, in a Danger zone, never hidden behind support. It says exactly when it will happen (scheduled deletion gives a date and a way to cancel until then) and sends a notification when it's done.
- **Passkeys first,** then passwords with a second step. Never our own sign-in scheme, never security questions, never a password emailed to someone.
- **Sign-in only when it's needed.** Marketing pages, help and status never ask people to sign in.
- **Never ask people to sign out** by changing a privacy setting, clearing cookies or similar: Sign out is in the account menu, and works.

## 20. Patterns

How whole jobs are done, the same way in every app. Each has its own page under [Patterns](/patterns/):

| Pattern | The rule in one line |
|---|---|
| [Page layouts](/patterns/page-layouts) | A page is a stack of PageSections: app pages `padding="sm"`, marketing pages a PageHero then `padding="lg"` bands. |
| [Saving](/patterns/saving) | Switches and single choices save at once and say "Saved"; anything typed waits for Save (a form's button, or the UnsavedChangesBar). |
| [Confirm or undo](/patterns/confirm-or-undo) | Can it be undone? Act at once and offer Undo in a toast. Can't it? Ask first with a ConfirmDialog. |
| [Loading, empty and errors](/patterns/loading-empty-errors) | AsyncState round every piece of loaded content; never a blank space, a lone spinner page or "No data". |
| [Slideover or page](/patterns/slideover-or-page) | Add or edit one thing without losing your place: Slideover. Something with its own sections or address: a page. |
| [Filtering lists](/patterns/filtering-lists) | Search first, filters next to it, results in a Table in a Card; the filters live in the URL. |
| [Telling people things](/patterns/feedback) | Toast for "it happened", Alert for "you need to know this here", a field's error for "fix this". |

## 21. Component reference

Every component: what it's for, what it isn't for, and what you may change. Everything not listed under *Approved* is fixed. The [general rules](#approved-customisations) apply to all of them: `class` and `ui` only place and size things, never restyle them.

### Layout

#### AppShell
- **Use for:** every app page. It places the Header, Sidebar, page and Footer.
- **Not for:** marketing pages and Keston ID's sign-in pages (no sidebar).
- **Approved:** `title`, `titleTo`, `app` (sets the accent), `launcher`, `items` or `sections`, `collapsible`, `user`, `userActions`, `signIn`, `footer`, `linkComponent`; `header` and `sidebar` for their own approved props; the header and sidebar slots.
- **Not allowed:** padding on `<main>` (use PageSections), a second header or sidebar, hiding the Footer.

#### Header
- **Use for:** the bar across the top, through AppShell.
- **Not for:** the top of a page's content (PageHeader).
- **Approved:** `logo` (the app icon) or `lockup`, `title`, the `start` slot for the AppLauncher, `trailing` for one or two icon buttons (e.g. notifications), the `account-menu` and `organisation` slots, `user.organisationLogo`.
- **Not allowed:** a different height, colour or account menu; navigation links in the header (they go in the Sidebar).

#### AppLauncher
- **Use for:** moving between Keston apps, in the Header's `start` slot (AppShell's `launcher`).
- **Approved:** `current`, `apps` (only to add an app that isn't in `kestonApps` yet), `align`.
- **Not allowed:** other links in it, or a launcher anywhere but the top left.

#### PageSection
- **Use for:** every band of a page: round the PageHeader, a Table, Cards, an EmptyState, a Timeline, a call to action.
- **Not for:** a box round content (put a Card in it); inside Cards or Slideovers.
- **Approved:** `title`, `description`, `headline`, `headingLevel`, `width`, `padding`, `align`, `background`, `divider`, `as`; all slots; `ui.container` for a max-width between the three widths only when matching an existing page.
- **Not allowed:** a border, shadow or corners on the band; your own vertical padding.

#### PageHero
- **Use for:** the top of a marketing, product or landing page. One per page.
- **Not for:** app pages (PageHeader).
- **Approved:** `title`, `description`, `headline`, `orientation`, `background`; slots; size `lg` Buttons in `actions`; a screenshot or illustration in the default slot (`rounded-lg`, `border border-ink/10`).
- **Not allowed:** a bigger or coloured title, background images behind the text, more than two actions.

#### PageHeader
- **Use for:** the top of every app page: breadcrumb, h1, status Badge, description, actions, toolbar.
- **Approved:** `title`, `description`, `breadcrumb`, `toolbar`, `linkComponent`; slots `badge`, `description`, `actions` (one primary), `toolbar-start` / `toolbar-end`, default (Tabs or an Alert under it).
- **Not allowed:** a second h1, a bigger title, more than one primary action.

#### Sidebar
- **Use for:** the app's main navigation, through AppShell.
- **Approved:** `items` / `sections` (icons on every item, at most two levels), `label`, `badge` and `badgeColor` on items, the `header` and `footer` slots.
- **Not allowed:** colours (the accent comes from the app's `--color-accent`), links to other apps (AppLauncher), more than two levels.

#### Footer
- **Use for:** the bottom of every page, through AppShell's `footer` (or on its own on marketing pages).
- **Approved:** `appName`, `version`, `build`, `links` / `moreLinks` (only Keston's), `languageSwitcher`, `themeSwitcher`.
- **Not allowed:** a custom footer, or more links than Help, Privacy and Terms on app pages.

#### SettingsRow
- **Use for:** one setting: its name and explanation on the left, its control (Switch, Select, Button) on the right. Inside a Card.
- **Approved:** `label`, `description`, the control in the default slot.
- **Not allowed:** more than one control per row; stacked forms (use form fields).

#### Card
- **Use for:** a group of related content on a page.
- **Not for:** a band of the page (PageSection), or decoration round a single line.
- **Approved:** `title`, `description`, `headingLevel`, `padding` (`none` for Tables and lists that run to the edges), `as`; slots `header`, `actions`, `footer` (its buttons on the right).
- **Not allowed:** coloured or tinted cards, other borders, shadows or corners, cards inside cards.

#### Divider
- **Use for:** splitting groups inside a card, menu or form; "or" between two ways of doing something.
- **Approved:** `orientation`, `label`.
- **Not allowed:** dividers between Cards or sections (that's what the gap is for; use PageSection's `divider` for bands).

#### Collapsible
- **Use for:** options most people won't need, tucked away (Advanced settings).
- **Approved:** `title`, `defaultOpen`, `divided`.
- **Not allowed:** hiding things people need to finish the task.

### Element

#### Button
- **Use for:** every action.
- **Not for:** going somewhere in a sentence or list (Link).
- **Approved:** `variant` (one `primary` per area), `size`, `square` (icon-only, with `aria-label`), `status` with its texts, `type`, `disabled`; `leading` / `trailing` icon slots; `as` a link component when it starts a task elsewhere ("Add users" → a page); `class` for width (`w-full` in a narrow card or on phones).
- **Not allowed:** custom colours, corners or padding; two primaries side by side; your own spinner.

#### Link
- **Use for:** going to another page or site, in text or a list.
- **Approved:** `href`, `as` + `to`, `newTab`, `icon`; `class` for `text-ink/65` beside a field label (e.g. "Forgot password?").
- **Not allowed:** making it look like a button, or removing the underline.

#### Badge
- **Use for:** a status, count or category beside something.
- **Approved:** `color` by meaning, `size`, `leading` / `trailing` icons.
- **Not allowed:** colours for decoration, sentences, clickable badges (use Chip or Button).

#### Chip
- **Use for:** things someone has chosen or entered (filters, recipients, tags).
- **Approved:** `size`, `removable` with `removeLabel`, `disabled`, `leading` icon.
- **Not allowed:** status (Badge), navigation.

#### Avatar · AvatarGroup
- **Use for:** a person (their picture or initials); several people.
- **Approved:** `user`, `size`, `profile` (a card on hover), `decorative` when the name is beside it; AvatarGroup's `max` and `label`.
- **Not allowed:** square avatars, coloured rings, avatars for things that aren't people (use an icon).

#### StatTile
- **Use for:** one number that matters, with its change, on a dashboard.
- **Approved:** `label`, `value`, `icon`, `change`, `changeLabel`, `trend`, `sentiment`, `description`, `href` / `as` (to the list behind it); slots; `h-full` in a grid.
- **Not allowed:** charts inside it (BarChart, LineChart), more than one number.

#### Spinner · Progress
- **Use for:** something loading inline (Spinner); how far along something is (Progress).
- **Approved:** Spinner's `size`, `label`, `value`, text colour from its parent; Progress's `value`, `max`, `segments`, `label`.
- **Not allowed:** a whole page that's only a spinner (AsyncState), spinners inside buttons (Button `status`).

#### RelativeTime · Age · ChangeIndicator
- **Use for:** "3 hours ago" (with the exact time on hover); someone's age; an old and new value.
- **Approved:** their data props, `tooltip` on RelativeTime.
- **Not allowed:** writing dates yourself.

#### Tooltip · InfoTip
- **Use for:** the name of an icon button, the exact value behind a short one (Tooltip); a short explanation beside a label (InfoTip).
- **Approved:** `text`, `side`, `align`, `delay`, `disabled`.
- **Not allowed:** anything people need to do the task, or anything clickable, in them.

### Form

#### Input · InputTextArea · InputPassword · InputNumber · InputDate · InputCode · InputRichText
- **Use for:** typing, each its own kind (see [Which component to use](#_2-which-component-to-use)).
- **Approved:** `label` (always), `helper` and `helperPlacement`, `hideLabel` (only where the context names it), `errorText`, `status` / `statusText` (e.g. "Saved" after saving at once), `disabled`, and each one's own limits (`min`, `max`, `step`, `maxLength`, `length`…); `leading` / `trailing` icons on Input; `class` for width (short for short answers).
- **Not allowed:** placeholder instead of a label, custom borders or heights, raw `<input>`s.

#### Select
- **Use for:** choosing one of about 6–30 (or many, `searchable`), or several (`multiple`).
- **Approved:** `options`, `groups`, `searchable`, `multiple`, `placeholder`, `emptyText`, the field props above, a `leading` icon.
- **Not allowed:** a raw `<select>`, or a Select for 2–5 options that should all be visible (RadioGroup).

#### Checkbox · CheckboxGroup · RadioGroup · CardSelect · Switch · SegmentedControl
- **Use for:** a yes/no saved with the form (Checkbox); several of a few (CheckboxGroup); one of 2–5 (RadioGroup); one of 2–5 that need explaining (CardSelect); on/off at once (Switch); a short choice in a toolbar or footer (SegmentedControl).
- **Approved:** `label`, `description` / `options`, `helper`, `errorText`, `disabled`, `columns` (CardSelect), `status` (Switch: "Saved"), `size` and `iconOnly` (SegmentedControl).
- **Not allowed:** a Switch that waits for Save, or a Checkbox that saves at once.

#### FileUpload
- **Use for:** choosing files; `drop` for a drop area.
- **Approved:** `label`, `accept`, `multiple`, `drop`, `description`, `variant`, `size`, `status`.

#### ImageCropper
- **Use for:** choosing the part of a picture to keep before it's uploaded. Profile pictures: `aspect` 1, `overlay="circle"`, then upload `toBlob({ maxSize: 512 })`.
- **Approved:** `src`, `aspect`, `overlay`, `label`, `maxZoom`, `crossorigin`, `v-model:crop`; a width `class`.
- **Not allowed:** a circle overlay on a picture that isn't shown round; uploading before the crop is confirmed.

#### FormField
- **Use for:** only building a new kind of field in Keston UI.
- **Not allowed:** in apps, when a ready-made field exists.

#### LanguageSwitcher · ThemeSwitcher
- **Use for:** already in the Footer. Don't add them anywhere else.

### Data

#### Table
- **Use for:** rows of records people scan, sort and select.
- **Approved:** `columns` (with `align`, `sortable`, `rowHeader`, `nowrap`, a width `class`), `rows`, `rowKey`, `caption`, `loading`, `size`, `stickyHeader`, `rowLink`, `selectable`, `manualSort`; cell slots (Badges, Menus, RelativeTime); inside a Card with `padding="none"`.
- **Not allowed:** clickable rows without `rowLink`, coloured rows, more than one Menu per row.

#### SummaryList
- **Use for:** labelled values about one thing (a record's details, answers to check).
- **Approved:** `items`, `layout`, `labelWidth`, `emptyLabel`, the `value` and `action` slots.

#### Timeline
- **Use for:** things that happened, in order: history, an incident's updates, a process, a changelog.
- **Not for:** a full searchable log (Table), steps people fill in (Steps).
- **Approved:** `items` (`title`, `description`, `date`, `icon`, `color` by meaning), `size`; slots for each part.
- **Not allowed:** colour as the only difference between events.

#### BarChart · LineChart
- **Use for:** amounts compared (bars), change over time (lines). They come with a table view.
- **Approved:** `label`, `data`, `series` (the chart palette, in order), `stacked` / `area`, `categoryLabel`, `height`, `format`.
- **Not allowed:** other chart libraries, brand or status colours for series, pie charts.

#### Checklist · Steps
- **Use for:** steps towards something, ticked off (Checklist); where someone is in a set of steps (Steps).
- **Approved:** their data props.

#### EmptyState · AsyncState · ResultState
- **Use for:** nothing there yet (EmptyState); round anything loaded: loading, couldn't load, empty (AsyncState); the end of a task (ResultState).
- **Approved:** `title`, `description`, `icon`, `headingLevel`, `size`; one or two Buttons in `actions`; EmptyState's `ui.icon` to animate it.
- **Not allowed:** jokes, exclamation marks, blank space instead.

#### Prose
- **Use for:** long text: privacy, terms, help articles, release notes.
- **Approved:** `size`.

### Navigation

#### Tabs
- **Use for:** views of the same thing, one at a time (a user's Profile and Apps).
- **Not for:** moving between pages of the app (Sidebar), or a short choice that applies at once (SegmentedControl).
- **Approved:** `tabs` (with icons, all or none), `label`, v-model in the URL.

#### Breadcrumb
- **Use for:** where this page sits, through PageHeader's `breadcrumb`. Shown from two levels deep.

#### ActionList
- **Use for:** picking one thing to go to (an account, an organisation).
- **Approved:** `items`, `appearance`, `chevron`, slots `leading`, `badges`, `after`.

#### Menu
- **Use for:** a few actions on one row or record, out of the way (⋯).
- **Approved:** `items` (icons on all or none; a destructive item last, and confirmed or undoable), `label` ("Actions for Jo Bloggs"), `size`, `linkComponent`.
- **Not allowed:** the main action of a page hidden in a Menu.

### Overlay

#### Slideover
- **Use for:** adding or editing one thing without leaving the page; multi-step forms (`steps`).
- **Approved:** `title`, `description`, `side`, `steps` with `validateStep`, `finishLabel`, `initialFocus`, `unsavedChanges` (always set it on a Slideover that edits something) with `@discard`; Cancel and one primary in the `footer`.
- **Not allowed:** a Slideover opening another Slideover; a whole section of the app in one.

#### ConfirmDialog
- **Use for:** "Are you sure?" before something that can't be undone.
- **Not for:** things that can be undone (act, then offer Undo).
- **Approved:** `title` as a question, `description` saying what will be lost, `confirmLabel` as a verb, `danger`, `status`.

#### Popover
- **Use for:** extra content or controls tied to one element (a filter panel, a profile card).
- **Approved:** `mode`, `content` placement, `arrow`, `modal`; `class` / `ui.content` for width only.

#### Notification · Toaster · NotificationPane
- **Use for:** "it happened" (a toast); the bell's list of past notifications.
- **Approved:** `type`, `title`, `description`, `action` (e.g. Undo, with `compact`), `duration` when it needs longer.
- **Not allowed:** toasts for errors in a form (the field's `errorText`), more than one toast for one action.

#### Alert
- **Use for:** something people need to know on this page; `appearance="banner"` for the whole app.
- **Approved:** `type`, `title`, `description`, `icon`, `dismissible`, `live`, `actions` (Buttons, `sm`).
- **Not allowed:** Alerts for "Saved" (a toast), or stacking more than two on a page (gather them into one list).

#### UnsavedChangesBar
- **Use for:** a page of settings people edit freely.
- **Approved:** `open`, `message`, `discardLabel`, `saveLabel`, `status`, `reserveSpace`.

## 22. Before you ship

- [ ] Built from Keston UI components; nothing hand-written that a component does.
- [ ] Only approved customisations: no colours, borders, corners, shadows or padding changed through `class` or `ui`.
- [ ] The page is a stack of PageSections, one width for the page.
- [ ] The app sets its own `--color-accent`, `--color-accent-contrast` and `--color-accent-fg`, and they pass contrast in light and dark.
- [ ] Every hover, press and selection fades (`transition`), nothing snaps.
- [ ] No hex colours, no Tailwind palette colours, no `text-black` / `bg-white` except paper and fixed cases.
- [ ] Only regular and bold text; sizes from the type scale.
- [ ] One primary button per area; labels are verbs in sentence case.
- [ ] Every field has a label and its `autocomplete`; errors say how to fix them; the smaller group (required or optional) is marked.
- [ ] Personal products say why they ask for personal data.
- [ ] Works at 200% zoom; touch targets are 44px on phones.
- [ ] Dialogs: focus starts on the safe button (Cancel, or what it keeps, e.g. "Keep editing"); Escape closes; unsaved Slideovers ask before closing.
- [ ] The view (tab, filters, search) is in the URL; Back and reload come back to it.
- [ ] Words for actions are the ones in the Words table.
- [ ] Headings use one size per level; cards use Card's `title`.
- [ ] Charts are BarChart or LineChart, so they have a table view.
- [ ] Empty, loading and error states are designed.
- [ ] Works at 360px wide, by keyboard, and with a screen reader.
- [ ] Looks right in light and dark mode.
- [ ] Every word goes through i18n.
- [ ] New library components have a spec, stories, a changeset, and pass `pnpm test:a11y`.
