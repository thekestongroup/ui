# Timeline

> Things that happened, in order, down a line.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Data/Timeline

## When to use

- An account's or record's history: signed in, password reset, added to a group.
- An incident's updates on a status page.
- The steps of something people are going through: an application's progress.
- A changelog or "What's new".

## When not to use

- A full, searchable log with filters: use a Table.
- Steps people complete themselves in a form: use Steps.
- A to-do list of what's left: use Checklist.

## Anatomy

| Part | Required | Notes |
|---|---|---|
| line | Yes | Joins the markers, from each to the next. |
| marker | Yes | A dot (coloured by meaning) or an icon in a circle. |
| title | Yes | What happened. Bold. |
| date | No | When: relative time for a Date, or text as given. Right of the title. |
| description | No | More detail. |
| content | No | Anything else under it (slot). |

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| items | TimelineItem[] | — | `{ title, description?, date?, icon?, color?, id? }`. |
| size | sm \| md | md | sm for narrow panels; md for a page or a Card. |

TimelineItem `color`: basic (default), primary, green, blue, yellow, red, by meaning as Badge. `date`: a Date shows as RelativeTime (the full date on hover); a string shows as it is.

Slots, each with `{ item, index }`: marker, title, date, description, content.

## Sizes

| Size | Marker | Gap to text | Between items |
|---|---|---|---|
| sm | 24px | 12px | 16px |
| md | 32px | 16px | 24px |

## Content guidelines

- Title: what happened, past tense, in a few words ("Password reset", "Resolved").
- Say who did it in the description ("By Sam Patel").
- Newest first for history; oldest first for a process.

## Accessibility

- An ordered list (`<ol>`): screen readers say how many items there are.
- Markers are decorative; the title and description carry the meaning, so colour is never the only signal.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `Timeline.vue` | — |
| iOS (SwiftUI) | — | A `List` with a leading marker view. |
| Android (Compose) | — | A `Column` with a leading marker. |

## Tokens used

| Token | Used for |
|---|---|
| color ink (10%) | line, icon marker border |
| color ink (45%) / primary / green / blue / yellow / red | dots |
| -fg colours | icons |
| color ink (65%) | date, description |

## Do / Don't

| Do | Don't |
|---|---|
| Use icons for different kinds of event. | Use colour as the only way to tell events apart. |
| Keep each item short. | Put whole paragraphs in items. |
