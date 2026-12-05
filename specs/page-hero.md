# PageHero

> The first section of a marketing or product page: what it is, why it matters, and what to do next.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Layout/PageHero

## When to use

- At the top of a marketing page, a product's home page, or a landing page.

## When not to use

- In an app: app pages start with a PageHeader.
- More than once on a page: later bands are PageSections.

## Anatomy

| Part | Required | Notes |
|---|---|---|
| band | Yes | Full width, with the page's side padding. 64px above and below, 96px from sm. |
| headline | No | Above the title, in the app's accent colour, or a Badge in its slot. |
| title | Yes | The page's h1. 36px, 48px from sm. |
| description | No | One or two sentences, lg. |
| actions | No | One or two Buttons, size lg; the main one primary. |
| media | No | A screenshot or illustration (default slot): under the text, or beside it with `orientation="horizontal"`. |

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| title | string | — | The h1. |
| description | string | — | Under the title. |
| headline | string | — | Above the title. |
| orientation | vertical \| horizontal | vertical | vertical: centred, media under. horizontal: text left, media right (stacked on narrow screens). |
| background | none \| surface \| muted | none | The band's background. |

Slots: default (media), headline, title, description, actions. `ui` adds classes to container, title, description, actions, media.

## Content guidelines

- Title: the benefit, in under ten words ("Run your school's accounts in one place"). No full stop.
- Description: who it's for and what it does, in plain words.
- Actions: one main action (primary) and at most one other (basic or ghost).

## Accessibility

- The title is the page's only h1.
- Media images need alt text describing what they show, or empty alt if purely decorative.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `PageHero.vue` | — |
| iOS / Android | — | Not used in apps. |

## Tokens used

| Token | Used for |
|---|---|
| color accent-fg | headline |
| color ink / ink (65%) | title / description |

## Do / Don't

| Do | Don't |
|---|---|
| Lead with what it does for people. | Lead with the company's name or a slogan. |
| Use size lg Buttons. | Put three or more actions in the hero. |
| Give screenshots `rounded-lg` and a border, like a Card. | Put text inside images. |
