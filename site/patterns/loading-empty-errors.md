# Loading, empty and errors

Anything loaded from a server can be loading, fail, be empty, or be there. Every one of those four is designed, the same way everywhere.

Wrap it in [AsyncState](/components/async-state):

```vue
<AsyncState
  :loading="loading"
  :error="error"
  :empty="!groups.length"
  empty-title="No groups yet"
  empty-description="Groups let you give apps and licences to many people at once."
  :empty-icon="UsersRound"
  retryable
  card
  @retry="load"
>
  <template #empty-actions><Button variant="primary">New group</Button></template>
  <Card padding="none"><Table … /></Card>
</AsyncState>
```

| State | What people see |
|---|---|
| Loading | A Spinner where the content will be, after a short delay (fast loads show nothing). A Table shows its own `loading` rows instead. After about 10 seconds, a line says it's still working. A job with a known size shows real progress ("140 of 600"). |
| Couldn't load | What went wrong in plain words, and Try again (`retryable`). Not the raw error code. |
| Empty | An EmptyState: what goes here and what to do about it, with the action. A search or filter that found nothing says so and offers to clear it. |
| There | The content. |

Everything else on the page (the Header, Sidebar, PageHeader, other sections) shows at once and stays usable while one part loads.

## Don't

- **A page that's only a spinner.** Show the PageHeader at once, and load inside the sections.
- **A blank space**, or "No data".
- **Hand-built loading and error states** (a Spinner in a div, an EmptyState with an error icon). AsyncState gets them right, including what screen readers hear.
- **A toast for a load error** on the page itself: the error belongs where the content would be.
