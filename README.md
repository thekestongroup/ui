# Keston UI

The component library for every Keston product. Built with Vue 3, [Reka UI](https://reka-ui.com)
(behaviour and accessibility) and [Tailwind CSS v4](https://tailwindcss.com) (styling).
Published as `@thekestongroup/ui`. Docs and Storybook: https://ui.keston.co.

## Getting started

```sh
pnpm install
pnpm dev
```

`pnpm dev` opens Storybook at http://localhost:6006. Every component has a live
playground with controls for its props, plus a docs page.

## Creating a component

```sh
pnpm new Button Element
```

The second argument is the component's group. Components are grouped as in
[Nuxt UI](https://ui.nuxt.com/components), in Storybook's sidebar and in
`src/index.ts`:

| Group | For |
|---|---|
| Layout | The frame of an app: AppShell, Header, PageHeader |
| Element | Small building blocks: Button, Badge, Avatar, Card, Chip, Divider, Spinner |
| Form | Anything people fill in or choose with: Input, Select, Checkbox, RadioGroup, Switch, Calendar, FormField |
| Data | Showing information: Table, StatTile, SummaryList, Checklist, RelativeTime, Age |
| Navigation | Moving around: Breadcrumb, Sidebar |
| Overlay | Things that float over the page: Popover, Slideover, Tooltip, InfoTip, Notification |

Component folders stay flat (`src/components/<Name>/`); the group only sets
where the component appears.

This creates:

| File | Purpose |
|---|---|
| `src/components/Button/Button.vue` | The component (starts unstyled) |
| `src/components/Button/Button.stories.ts` | Storybook playground |
| `specs/button.md` | Platform-neutral spec: anatomy, sizes, states, rules |

and exports it from `src/index.ts`, at the end of its group. Props you add to the component appear in
Storybook's Controls panel automatically.

Each component is done when:

1. The spec in `specs/` is filled in.
2. It uses tokens from `src/styles/theme.css`, not hard-coded values, where a token exists.
3. Its story covers every variant, size and state.
4. It works in dark mode, with a keyboard, and at phone width, with no issues in Storybook's Accessibility panel.
5. A changeset is added (`pnpm changeset`).

## Structure

```
src/
  components/   one folder per component (.vue + .stories.ts)
  lib/          shared helpers (cn)
  styles/       theme.css — the Tailwind @theme tokens
  index.ts      public exports
specs/          platform-neutral component specs (+ _template.md)
tokens/         token notes; later the cross-platform token source
docs/           Storybook docs pages (.mdx)
scripts/        pnpm new
.storybook/     Storybook config
.changeset/     pending release notes
```

## Scripts

| Command | Description |
|---|---|
| `pnpm dev` | Storybook with hot reload |
| `pnpm new <Name> <Group>` | Scaffold a component, story and spec |
| `pnpm build` | Type-check and build the library to `dist/` |
| `pnpm typecheck` | Type-check only |
| `pnpm build-storybook` | Build Storybook as a static site |
| `pnpm changeset` | Record a change for the next release |

## Using the library in an app

```sh
pnpm add @thekestongroup/ui
```

In the app's main CSS file:

```css
@import "tailwindcss";
@import "@thekestongroup/ui/theme.css";
```

`theme.css` adds the Keston tokens and tells Tailwind to scan the library's
components for classes. Then:

```vue
<script setup lang="ts">
import { Button } from '@thekestongroup/ui'
</script>
```

## Releasing

Versions follow [semver](https://semver.org): **patch** = bug fix,
**minor** = something new, **major** = breaking change (renamed or removed
prop, component or token).

1. With each change, run `pnpm changeset` and commit the file it creates.
   Merging only collects changes: nothing is released yet.
2. The **Release PR** workflow keeps a "Release vX" pull request up to date
   with every changeset waiting on `main`: the new version in `package.json`
   and the entry in `CHANGELOG.md`. It only proposes the release. You can also
   run it by hand: Actions → Release PR → Run workflow.
3. When you want a release, merge that pull request. The **Tag release**
   workflow then tags it, creates a GitHub Release and starts the **Publish**
   workflow, which stages the release on npm (trusted publishing, no token
   needed).
4. Approve the staged release on npmjs.com to make it live.

If staging on npm fails, run **Publish** again by hand on the release's tag
(e.g. `v0.4.0`); it skips a version that's already on npm.

## Credits

- Emoji pictures: [Twemoji](https://github.com/discord/twemoji) (Discord's copy), © Twitter, Inc. and other contributors, licensed [CC-BY 4.0](https://creativecommons.org/licenses/by/4.0/). Emoji names from [Emojibase](https://emojibase.dev) (MIT).
- Lato: © Łukasz Dziedzic, [SIL Open Font License](https://openfontlicense.org).
