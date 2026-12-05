# Filtering lists

How every list of records (users, groups, apps, logs) is searched, filtered, sorted and acted on.

## Layout

1. **PageHeader**, with the main action (Add users) on the right.
2. **Search and filters**, one row above the Table: the search box first, then filters as Chips ("Role: Admin ×") added from an "Add filter" Button. Saved views most people use ("Locked", "MFA off", "Admins") can be Tabs under the PageHeader.
3. **The Table** in a Card with `padding="none"`, sortable by its column headers.
4. **Selecting rows** shows what you can do to them: the count and the actions replace the PageHeader's toolbar ("3 selected · Reset passwords · Disable · ⋯").

## Rules

- **The list's search is for this list**; the app's one search (⌘K) is for jumping anywhere.
- **Filters live in the URL** (`?role=admin&q=smith`), so a filtered list can be shared, bookmarked and come back after Back.
- **Search as people type**, after a short pause; no Search button.
- **Show what's applied.** Every filter in use is a Chip that can be removed; "Clear all" when there's more than one.
- **Say when nothing matched**: an EmptyState ("No users match these filters") with Clear filters.
- **Counts:** say how many there are ("1,284 users"), and how many match when filtered ("12 of 1,284").
- **Row actions** are in a Menu at the end of the row; the row itself opens the record (`rowLink`).
