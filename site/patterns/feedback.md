# Telling people things

| What happened | Use | Example |
|---|---|---|
| Something they did worked | A toast (Notification), `success`, compact when there's an Undo | "Jo Bloggs added" |
| Something they did failed | A toast, `error` (it stays until closed), saying why and what to do | "Couldn't save the password policy. Try again." |
| A field needs fixing | The field's `errorText`, under it | "Enter an email address, e.g. jo@school.org" |
| Something they need to know on this page | An Alert, in the PageHeader's default slot | "This organisation is awaiting verification." |
| Something about the whole app | An Alert with `appearance="banner"`, under the Header | "Keston Support is signed in to your organisation until 16:00." |
| Something that happened while they were away | A notification in the bell's pane | "3 people asked for access to Work" |
| A short explanation they might want | InfoTip beside the label | — |

## Rules

- **One message per event.** Not a toast *and* an Alert for the same thing.
- **Toasts are for things that happened**, not instructions. If people must act, it's an Alert on the page (or a toast with an action that stays).
- **Alerts gather.** More than two on a page become one "Needs attention" list.
- **Words:** say what happened in the title ("Password reset"), and why or what next in the description. No "Success!", no exclamation marks.
- **Errors** say what went wrong and what to do, in people's words, never a code alone.
