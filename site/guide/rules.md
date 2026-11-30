# Rules

How to build a Keston page so it looks and behaves like every other one. These rules are for anyone building a Keston app, product page or tool, and for reviewing one. If two pages do the same job differently, one of them is breaking a rule here, or this page is missing one: add it.

The short version:

1. Build with Keston UI components. Don't hand-write HTML and CSS for something a component already does.
2. Use the theme's tokens for every colour, and Tailwind's scale for every size and space.
3. One look per job: the same kind of thing is always shown with the same component, in the same place, with the same words.
4. It has to work by keyboard, with a screen reader, on a phone, and in light and dark mode.

---

## 1. Components first

- **Use the component.** If Keston UI has a component for the job, use it, even if a plain `<button>`, `<select>` or `<input>` looks easier. Components carry the right sizes, states, focus ring, dark mode, translations and accessibility; hand-written HTML has to get all of them right again and usually doesn't.
- **Don't restyle components.** Use their props (`variant`, `size`, `padding`) and slots. A `class` on a component is for layout around it (width, margin, grid placement), not for changing its colours, borders, corners or text.
- **Missing something? Add it to the library.** If no component fits, build it in Keston UI with a spec (`specs/`), stories and a changeset, then use it in the app. Don't build a one-off in the app: the next app will build a slightly different one.
- **Copy the examples.** Storybook's *Examples* (App pages, Form layout, Keston ID pages, School pages) are the reference for whole pages. Start from the nearest one.

## 2. Which component to use

### Page structure

| You need | Use |
|---|---|
| A whole app page: header, sidebar, content, footer | `AppShell` (it places `Header`, `Sidebar` and `Footer` for you) |
| The bar across the top | `Header` (via AppShell). Account actions go in its account menu, never in the page |
| The app's main navigation | `Sidebar` (via AppShell) |
| Moving between Keston apps | `AppLauncher` (in the Header) |
| The top of a page: title, breadcrumb, status, main actions | `PageHeader`. Every page has one |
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
| Choosing the language | `LanguageSwitcher` (already in the Footer) | |
| Choosing light / dark / device | `ThemeSwitcher` (already in the Footer) | |

### Acting

| You need | Use |
|---|---|
| Any action: Save, Cancel, Export, Delete, open a panel | `Button` |
| Going to another page or site, in a sentence or list | `Link` |
| A few actions on one row or record, out of the way | `Menu` (the ⋯ button) |
| Picking one thing to go to: an account, an organisation | `ActionList` |
| "Are you sure?" before deleting, leaving or removing access | `ConfirmDialog` |
| Editing or adding something without leaving the page | `Slideover` |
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
| A person | `Avatar`; several people: `AvatarGroup` |
| A time ("3 hours ago") | `RelativeTime` |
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

## 6. Type

Full details on [Typography](/guide/typography).

- **Lato, regular (`font-normal`) and bold (`font-bold`) only.** No `font-medium`, `font-semibold` or `font-light`: the font isn't shipped in those weights, so the browser fakes them.
- **Sizes:** `text-xs` (12px) helper text and captions; `text-sm` (14px) most interface text; `text-base` (16px) body text and card titles; `text-lg` (18px) panel titles; `text-2xl` (24px) page titles. Bigger only for StatTile figures.
- **Headings, one size per level, everywhere:**

  | Level | What | Size | How |
  |---|---|---|---|
  | `h1` | The page title | `text-2xl font-bold` | PageHeader's `title`. Never written by hand |
  | `h2` | A heading over a group of cards ("Your requests") | `text-lg font-bold` | Written by hand above the cards, which then take `headingLevel="3"` |
  | `h2` | A card (when not in a group) | `text-base font-bold` | Card's `title` (and `description`). Not an `<h2>` inside the Card |
  | `h3` | A card in a group | `text-base font-bold` | Card's `title` with `headingLevel="3"` |
  | `h3` / `h4` | A group inside a card | `text-sm font-bold` | Written by hand, one level below the card's |
  | Panel | A Slideover's title | `text-lg font-bold` | Slideover's `title` |

  The level follows the page's outline, not the look you want: if a heading should look bigger, it's probably a Card of its own.
- **Bold** for headings, names and totals. Not for whole sentences or for emphasis in body text (rephrase instead).
- **Numbers** that line up in columns use `tabular-nums`. Codes, IDs and hashes use `font-mono`.
- **No all-caps** except the tiny group labels components already use (e.g. a Select group heading). Never underline anything that isn't a link.

## 7. Spacing and layout

- **Tailwind's scale only.** No arbitrary values (`p-[13px]`, `mt-[7px]`) unless matching something outside our control.
- **Gaps, not margins.** Lay out with `flex` / `grid` and `gap-*`. Common gaps:
  - `gap-1` / `gap-1.5`: a label and the thing it labels.
  - `gap-2`: buttons in a row, icon and text.
  - `gap-4`: fields in a form, items in a card.
  - `gap-6`: cards on a page, sections.
- **The page wrapper.** Inside AppShell, every page's content sits in one wrapper: `flex flex-col gap-6 p-4 sm:p-6`, PageHeader first, then the Cards. AppShell doesn't pad `<main>`; this wrapper does, so every page lines up.
- **Page width**, added to that wrapper, by kind of page:
  - Forms and settings: `max-w-3xl`.
  - A record's details, or a mix of cards: `max-w-4xl`.
  - Dashboards: `max-w-6xl`.
  - Tables of many records: no maximum.
- **Cards** have their own padding (`padding="md"`: 16px on phones, 24px on wider screens). Content inside a card doesn't add more.
- **Phones first.** Every page works at 360px wide. Rows of buttons wrap; side-by-side fields stack; tables scroll sideways inside their Card, never the whole page.

## 8. Corners, borders and shadows

- **Corners are small and set by the component.** Buttons and fields: 4px (`rounded`); large buttons 6px (`rounded-md`); cards 8px (`rounded-lg`); avatars, badges and switches round (`rounded-full`). Don't round things more to make them "softer".
- **Nested corners:** inner radius = outer radius minus the gap. Items flush inside a panel (menu and select options) are square; the panel keeps its corners.
- **Borders:** 1px `border-ink/10`. No thicker borders except the inset line on a chosen CardSelect.
- **Shadows:**
  - `shadow-xs`: things resting on the page (cards, fields, basic buttons).
  - `shadow-md`: floating panels (popovers, menus).
  - `shadow-lg`: tooltips and toasts.
  - Nothing else. No coloured shadows, no glows.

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

## 11. Motion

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
- **Targets** are at least 24×24px.
- **Structure:** one `<h1>` per page (PageHeader's title), headings in order, landmarks from AppShell (`header`, `nav`, `main`, `footer`).
- **Don't hide things only visually** that matter (use `sr-only` text where an icon carries meaning) and don't hide from screen readers what sighted people need.
- **Announce changes** that happen away from focus with the components' live regions (toasts, Button status, Slideover steps).
- **Test it:** `pnpm test:a11y` checks every story with axe in light and dark mode, and runs in CI on every pull request. A new component isn't done until its stories pass.

## 13. Light and dark mode

- **Every app supports both.** Put `data-theme="system"` on `<html>` and call `initTheme()` in `main.ts`. People choose in the Footer (or the account menu); it's remembered.
- **Build with tokens and it just works.** If something looks wrong in dark mode, a token is missing; fix the class, don't add a `dark:` override. `dark:` is only for the rare value a token can't express.
- **Things that stay light:** paper (document previews), QR codes, printed pages. Use `bg-white` / `text-black` for exactly these.
- **Check both** before shipping: Storybook's Theme toolbar, or your device setting.

## 14. Before you ship

- [ ] Built from Keston UI components; nothing hand-written that a component does.
- [ ] No hex colours, no Tailwind palette colours, no `text-black` / `bg-white` except paper and fixed cases.
- [ ] Only regular and bold text; sizes from the type scale.
- [ ] One primary button per area; labels are verbs in sentence case.
- [ ] Every field has a label; errors say how to fix them.
- [ ] Headings use one size per level; cards use Card's `title`.
- [ ] Charts are BarChart or LineChart, so they have a table view.
- [ ] Empty, loading and error states are designed.
- [ ] Works at 360px wide, by keyboard, and with a screen reader.
- [ ] Looks right in light and dark mode.
- [ ] Every word goes through i18n.
- [ ] New library components have a spec, stories, a changeset, and pass `pnpm test:a11y`.
