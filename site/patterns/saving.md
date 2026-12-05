# Saving

One rule in every app: **if it's one click, it saves at once; if it's typed, it waits for Save.**

| What people change | When it saves | What they see |
|---|---|---|
| A Switch | At once | The Switch's `status="success"` with `statusText="Saved"` beside it; on failure, it flips back and an error toast says why |
| One choice that applies at once (a Select, SegmentedControl or RadioGroup in a settings row) | At once | The same "Saved" status |
| A form you fill in and send (add a user, request access) | When they press the primary Button | The Button's `status` (Saving… → Saved), then a toast or the next page |
| A page of settings with typed values (password policy, profile fields) | When they press Save in the UnsavedChangesBar | The bar appears after the first edit, offers Discard and Save, and goes away once saved |
| One thing edited in a Slideover | When they press Save in its footer | The Button's status, then the Slideover closes and a toast confirms |

## Don't

- **Don't save typed text as people type** (no timers). Half-typed values get saved, and people can't tell when it happened. Use the UnsavedChangesBar.
- **Don't mix** at-once and Save on the same Card. If a Card has a typed field, everything on it waits for Save.
- **Don't add a Save button** next to a Switch.
- **Don't leave a page with unsaved changes** without asking: the UnsavedChangesBar's parent should warn on route change.

## Failure

- The control goes back to what it was (a Switch flips back; typed values stay, so nothing is lost).
- An error toast says what went wrong and, if it helps, offers Try again.
- Field problems go in the field's `errorText`, not a toast.
