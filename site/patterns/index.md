# Patterns

Components are the parts; patterns are how the parts are put together for a job. Every Keston app does each of these jobs the same way, so people learn it once.

| Pattern | The rule in one line |
|---|---|
| [Page layouts](./page-layouts) | A page is a stack of PageSections: app pages `padding="sm"`, marketing pages a PageHero then `padding="lg"` bands. |
| [Saving](./saving) | Switches and single choices save at once and say "Saved"; anything typed waits for Save. |
| [Confirm or undo](./confirm-or-undo) | Can it be undone? Act at once and offer Undo. Can't it? Ask first with a ConfirmDialog. |
| [Loading, empty and errors](./loading-empty-errors) | AsyncState round every piece of loaded content. Never a blank space or "No data". |
| [Slideover or page](./slideover-or-page) | One thing, without losing your place: Slideover. Its own sections or address: a page. |
| [Filtering lists](./filtering-lists) | Search first, filters beside it, results in a Table in a Card; filters live in the URL. |
| [Telling people things](./feedback) | Toast for "it happened", Alert for "you need to know this here", a field's error for "fix this". |

The [Guidelines](/guide/guidelines) have the rules for each component; these pages have the rules for the flows between them.
