# PageSection

> One band of a page: the page's full width, as tall as its content. Pages are a stack of them.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Layout/PageSection

## When to use

- To build any page as a stack of bands: a PageHeader, a Table, an EmptyState, a Timeline, a row of Cards, a call to action.
- To give a group of content a heading with actions on the right ("Recent activity" · See all).
- On marketing pages, for each band under the PageHero (features, what's new, the last call to action), with `padding="lg"` and a `background` to set bands apart.

## When not to use

- For the top of a marketing page: use PageHero.
- For a box round related content: put a Card inside the section. A section has no border or shadow.
- Inside a Card or a Slideover: sections are for the page itself.

## Anatomy

| Part | Required | Notes |
|---|---|---|
| band | Yes | The page's full width, edge to edge. Carries the background and the divider. |
| container | Yes | The content, at most `width` wide, centred, with the page's side padding (16px, 24px from sm). |
| headline | No | A few words above the title, in the app's accent colour. |
| title | No | The section's heading (h2 by default). |
| description | No | A sentence or two under the title. |
| actions | No | Buttons beside the heading (under it when centred). |
| body | No | The content (default slot). |

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| title | string | — | The heading. |
| description | string | — | Under the title. |
| headline | string | — | Above the title. |
| headingLevel | 2 \| 3 \| 4 | 2 | To fit the page outline. |
| width | full \| wide \| narrow | wide | full: tables, dashboards. wide: 72rem, most pages. narrow: 48rem, forms, settings, reading. |
| padding | none \| sm \| md \| lg | md | sm: app pages (stacked sections 24px apart). md: 48–64px. lg: 64–96px, marketing. |
| align | start \| center | start | Heading on the left (apps) or centred (marketing). |
| background | none \| surface \| muted | none | The band's background. |
| divider | boolean | false | A line along the top. |
| as | string | section | The element. Use `div` for a band without a heading of its own (e.g. round a PageHeader). |

Slots: default, headline, title, description, actions. `ui` adds classes to container, header, title, description, actions, body.

## Spacing

| padding | Top / bottom | Between heading and body |
|---|---|---|
| sm | 12px each (8px on phones); the first and last 24px (16px), so stacked sections are 24px apart like Cards | 24px |
| md | 48px, 64px from sm | 24px |
| lg | 64px, 96px from sm | 40px |

The title is xl (text-3xl to 4xl with `lg`), the description sm (lg with `lg`).

## Content guidelines

- Title: what's in the section, in a few words ("Recent activity", "Built for schools").
- Headline: a category, not a sentence ("Features", "Security").
- One or two actions at most; "See all" goes here, not under the content.

## Accessibility

- With a title and `as="section"`, the band is a region named by its heading (`aria-labelledby`).
- Keep heading levels in order: the page's h1 is in PageHeader or PageHero; sections are h2, sections inside them h3.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `PageSection.vue` | — |
| iOS (SwiftUI) | — | `Section` in a `List` or a padded `VStack`. |
| Android (Compose) | — | A padded `Column` with a heading. |

## Tokens used

| Token | Used for |
|---|---|
| color accent-fg | headline |
| color ink / ink (65%) | title / description |
| color surface, surface-muted | backgrounds |
| color ink (10%) | divider |

## Do / Don't

| Do | Don't |
|---|---|
| Build pages as a stack of sections, one job each. | Add your own margins or padding between parts of a page. |
| Use `narrow` for forms and settings, `full` for tables. | Pick a different max-width per page. |
| Put Cards inside a section for boxed content. | Give a section a border, shadow or rounded corners. |
