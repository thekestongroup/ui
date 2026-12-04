# Confirm or undo

Asking "Are you sure?" every time teaches people to click Yes without reading. So:

**Can it be undone? Do it at once and offer Undo. Can't it? Ask first.**

## Undo: for things that can be put back

Removing someone from a group, revoking a role, archiving, disabling an account, removing a filter.

```ts
const { notify } = useNotifications()

await api.removeFromGroup(user, group)
notify({
  type: 'success',
  compact: true,
  title: `${user.name} removed from ${group.name}`,
  action: { label: 'Undo', onSelect: () => api.addToGroup(user, group) },
})
```

- A `compact` toast with an Undo `action` stays for 10 seconds (longer than one without).
- Undo puts things back exactly as they were, and says so ("Jo Bloggs added back").
- For many at once ("12 users disabled"), Undo undoes all of them.

## Confirm: for things that can't be put back

Deleting for good, deleting an organisation, resetting a password (the old one is gone), sending an email, anything that costs money.

```vue
<ConfirmDialog
  v-model:open="confirming"
  danger
  title="Delete Jo Bloggs?"
  description="Their account, files and sign-in history are deleted. You can't undo this."
  confirm-label="Delete account"
  :status="status"
  @confirm="remove"
/>
```

- The title is a question naming the thing ("Delete Jo Bloggs?"), not "Are you sure?".
- The description says what will be lost.
- The button says the action ("Delete account"), never "Yes" or "OK". `danger` when it destroys something.
- For the most serious (deleting an organisation), ask them to type its name in the dialog before the button turns on.
- Two buttons: the safe one on the left and the action on the right. Never more than three.
- Focus starts on the safe button, so Enter straight away is harmless; screen readers still read the title and description. ConfirmDialog does this.
- The safe button is **Cancel**, unless the action is a cancel or a discard: then it names what it keeps ("Keep editing").
- Escape and clicking outside cancel, and focus goes back to the button that opened it.

## Where destructive actions live

- In a "Danger zone" Card at the bottom of a record's page, or last in a row's Menu.
- Never the primary action of a page, and never next to Save.
