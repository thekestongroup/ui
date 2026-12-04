# Getting started

Keston UI is published on npm as `@thekestongroup/ui`. It needs Vue 3.5 or later, vue-i18n 11 and Tailwind CSS v4.

## Install

```sh
pnpm add @thekestongroup/ui vue-i18n
```

## Add the theme

In your app's main CSS file, after Tailwind:

```css
@import "tailwindcss";
@import "@thekestongroup/ui/theme.css";
```

`theme.css` adds Keston's colours and font (Lato, served with the library, so no requests to Google). It also tells Tailwind to scan the library's components for the classes they use.

## Set up languages

Components take their words (button names, screen reader text, messages) from [vue-i18n](https://vue-i18n.intlify.dev), so every app needs it installed. `createKestonI18n` sets it up with Keston UI's words and yours; see [Languages](/guide/languages).

```ts
import { createApp } from 'vue'
import { createKestonI18n } from '@thekestongroup/ui'
import App from './App.vue'
import en from './locales/en.json'

createApp(App).use(createKestonI18n({ messages: { en } })).mount('#app')
```

## Turn on dark mode

Keston UI's colours switch with `data-theme` on `<html>`: `light`, `dark` or `system` (follow the device). Let people choose, and remember it, with `initTheme` before mounting, and a ThemeSwitcher (the Footer has one built in, and it fits in the Header's account menu):

```ts
import { initTheme } from '@thekestongroup/ui'

initTheme() // the saved choice, or follow the device
createApp(App).use(createKestonI18n({ messages: { en } })).mount('#app')
```

Also put `data-theme="system"` on `<html>` in `index.html`, so the first paint matches the device before the script runs. Anything built from Keston's colour tokens works in both modes; see [Colours](/guide/colours).

## Set your app's accent

Each app has its own colour (its app icon's), used for primary buttons, chosen controls, the Sidebar's current page, the selected Tab and section headlines. The app sets it, in its main CSS after the theme; without it, it's Keston blue:

```css
:root {
  --color-accent: light-dark(#6b3fe0, #7650ea);    /* fills */
  --color-accent-contrast: #ffffff;                /* text on the fill */
  --color-accent-fg: light-dark(#6b3fe0, #b7a0ff); /* text on the page */
  --color-focus: var(--color-accent-fg);           /* optional: the focus ring too */
}
```

Each pair must pass 4.5:1 in light and dark. See [Colour](/guide/guidelines#_5-colour) in the Guidelines.

## Use a component

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { Button, Input } from '@thekestongroup/ui'

const name = ref('')
</script>

<template>
  <form class="flex flex-col gap-4">
    <Input v-model="name" label="Full name" />
    <Button type="submit" variant="primary">Save</Button>
  </form>
</template>
```

Every component is typed, so your editor shows its props and what they do.

## Find your way around

- **[Guidelines](/guide/guidelines)**: every rule on one page: which component for which job, what you may change, spacing, corners, colour and words.
- **[Patterns](/patterns/)**: how whole jobs are done the same way everywhere: saving, deleting, loading, filtering.
- **[Components](/components/button)**: one page per component, with a live example, when to use it, its props, and how it behaves for keyboard and screen-reader users.
- **[Storybook](https://ui.keston.co/storybook/)**: every component with controls for each prop, plus whole example pages built from them.
- **[Changelog](/changelog)**: what changed in each version.

## Versions

Keston UI follows [semver](https://semver.org). Before 1.0, a minor version (0.3 → 0.4) can include breaking changes, which the [changelog](/changelog) points out.
