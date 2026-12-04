# Page layouts

Every page is a stack of [PageSection](/components/page-section)s: bands the page's full width, each as tall as what's in it. One section, one job.

## App pages

Inside AppShell. Sections use `padding="sm"`, so they're 24px apart and 24px from the page's edges (16px on phones), and every page has the same width for all its sections.

```vue
<AppShell title="Keston Admin" launcher :sections="nav" :user="user" :footer="{ appName: 'Keston Admin' }">
  <PageSection padding="sm" width="full" as="div">
    <PageHeader title="Users" :toolbar="toolbar">
      <template #actions><Button variant="primary">Add users</Button></template>
    </PageHeader>
  </PageSection>

  <PageSection padding="sm" width="full" as="div">
    <Card padding="none"><Table … /></Card>
  </PageSection>

  <PageSection padding="sm" width="full" title="Recent activity">
    <template #actions><Button size="sm">See all</Button></template>
    <Card><Timeline :items="activity" /></Card>
  </PageSection>
</AppShell>
```

| Kind of page | Width | What's in it, top to bottom |
|---|---|---|
| A list (Users, Groups) | `full` | PageHeader · filters and the Table in a Card · related cards |
| A record (a user, an app) | `wide` | PageHeader (with Tabs under it) · Cards of details, each a SettingsRow list or a SummaryList · a "Danger zone" Card last |
| Settings | `narrow` | PageHeader · one Card per group of SettingsRows · UnsavedChangesBar if anything is typed |
| A dashboard | `full` | PageHeader · "Needs attention" first · StatTiles · charts and activity |
| A form on its own page | `narrow` | PageHeader · one Card per group of fields · the Card's footer holds Cancel and the primary |

- The PageHeader is always first and always has a section of its own (`as="div"`: it has its own h1).
- A section with a `title` is a region with an h2; Cards inside it take `headingLevel="3"`.
- Alerts about the page go in the PageHeader's default slot, not in a section of their own.

## Marketing and product pages

No AppShell. A PageHero, then bands with `padding="lg"`, then the Footer.

```vue
<PageHero headline="Keston Admin" title="Run your school's accounts in one place" description="…">
  <template #actions>
    <Button size="lg" variant="primary">Get started</Button>
    <Button size="lg" variant="ghost">See how it works</Button>
  </template>
</PageHero>
<PageSection padding="lg" background="surface" headline="Features" title="Built for schools">…Cards…</PageSection>
<PageSection padding="lg" width="narrow" title="What's new"><Timeline :items="news" /></PageSection>
<PageSection padding="lg" align="center" background="muted" title="Ready when you are">…actions…</PageSection>
<Footer app-name="Keston Admin" />
```

- Alternate `background="none"` and `"surface"` so bands stand apart; the last call to action is `muted` and centred.
- Headlines use the app's accent colour (its `--color-accent-fg`).
- At most one PageHero, and one primary Button per band.

See it whole in Storybook: *Examples / Page sections*.
