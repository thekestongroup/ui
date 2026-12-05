# Slideover or page

| Use a Slideover when… | Use a page when… |
|---|---|
| Adding or editing **one thing** (a user, a rule, a domain) | The thing has **its own sections** (a user's profile, apps, security) |
| People should **keep their place** in the list behind | People will **link to it** or come back to it (it needs an address) |
| It takes **a minute** (one form, or a few steps) | It takes **a while**, or has its own lists and actions |
| It ends with **Save or Add** | People **move around inside** it |

- **Multi-step adds** (Add user: details → roles → check) use Slideover's `steps`, with a "Check and add" step last.
- **Ask before throwing away edits.** Pass `unsaved-changes` while there are edits: closing then (×, Escape, clicking outside, Cancel) asks "Discard changes?" with Keep editing and Discard, and `@discard` is where you put the edits back. With nothing changed, it closes at once; closing it yourself after saving (`v-model:open`) never asks.

  ```vue
  <Slideover v-model:open="editing" title="Edit student" :unsaved-changes="changed" @discard="reset">
  ```
- **Never stack** a Slideover on a Slideover. If it needs another panel, it's a page.
- **Never a Slideover for reading**: a record's details are a page.
- **After saving**, the Slideover closes, the list behind updates in place, and a toast confirms ("Jo Bloggs added", with Open if they'll want to go to it).
- **Dialogs** (ConfirmDialog) are only for confirming. Forms never go in a dialog.
