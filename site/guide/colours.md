# Colours

Keston's colours are Tailwind theme tokens, defined in `theme.css`. Use them by name in classes, e.g. `bg-primary`, `text-ink/65`, `border-ink/10`. Never use raw hex values or Tailwind's own palette (`gray-500`, `blue-600`): every token has a light and a dark value, so anything built from tokens works in dark mode with no extra work.

Hex values for both modes, for native apps, are in `tokens/README.md`.

## Text, lines and tints: `ink`

`ink` is near-black in light mode and near-white in dark. Use it with an opacity rather than inventing greys:

| Class | Use for |
|---|---|
| `text-ink` | Body text, headings, values |
| `text-ink/65` | Secondary text: helper text, descriptions, captions, metadata |
| `text-ink/55` | Placeholders only |
| `border-ink/10` | Card, divider, table and button borders |
| `border-ink/45` | Outlines of form fields, checkboxes and radios (3:1 contrast, WCAG 1.4.11) |
| `bg-ink/10` | A divider drawn as a 1px block |

## Surfaces

| | Token | Light | Dark | Use for |
|---|---|---|---|---|
| <span class="swatch" style="background:#f5f5f5"></span> | `background` | neutral-100 | neutral-950 | The page behind the content |
| <span class="swatch" style="background:#ffffff"></span> | `surface` | white | neutral-900 | Cards, fields, Header, Sidebar, Footer |
| <span class="swatch" style="background:#ffffff"></span> | `surface-elevated` | white | neutral-800 | Things that float: popovers, menus, toasts |
| <span class="swatch" style="background:#e5e5e5"></span> | `surface-muted` | neutral-200 | neutral-800 | A solid grey fill: code boxes, "+3" in an AvatarGroup, a banner |

## Brand and status

As fills, with white text on them (black on yellow):

| | Token | Hex (light) | Use for |
|---|---|---|---|
| <span class="swatch" style="background:#023750"></span> | `primary` | `#023750` | Keston blue: primary buttons, selected items, switches. A lighter sky blue in dark mode |
| <span class="swatch" style="background:#007a16"></span> | `green` | `#007A16` | Success |
| <span class="swatch" style="background:#f1c70b"></span> | `yellow` | `#F1C70B` | Warnings. Black text on it |
| <span class="swatch" style="background:#d2042d"></span> | `red` | `#D2042D` | Errors and destructive actions |
| <span class="swatch" style="background:#035483"></span> | `blue` | `#035483` | Information |
| <span class="swatch" style="background:#007fc9"></span> | `focus` | `#007FC9` | The keyboard focus ring, and nothing else |

As text or icons, use the `-fg` versions: `text-primary-fg`, `text-red-fg`, `text-green-fg`, `text-blue-fg`, `text-yellow-fg`. They're the same colour in light mode (a darker amber for yellow, which fails contrast on white) and lighter shades in dark mode, so they pass 4.5:1 in both.

## States

The same everywhere, from shared tokens:

| State | Things with no fill (ghost buttons, menu items, rows) | Basic buttons | Coloured fills (primary, danger) |
|---|---|---|---|
| Rest | none | `bg-control` | the colour |
| Hover | `bg-hover` (ink 5%) | `bg-control-hover` | `brightness-90` |
| Pressed | `bg-pressed` (ink 10%) | `bg-control-pressed` | `brightness-80` |
| Selected, open, keyboard-highlighted | `bg-selected` (ink 10%) | | |
| Disabled | `opacity-40` | `opacity-40` | `opacity-40` |
| Focus | 2px `outline-focus` ring, keyboard only (`focus-visible`) | | |

`control` is white in light mode and a see-through white in dark, so a basic button is always a step lighter than whatever it sits on: a card, a menu or the page.

## `black` and `white`

They never change between modes. Use them only where the colour must stay put: white text on a coloured fill, black text on yellow, the dimmed backdrop behind a Slideover (`bg-black/40`), paper (a PDF page preview), a QR code's background.
