# ThemeSwitcher

> Chooses light, dark or matching the device.

**Status:** Draft · **Figma:** _link_ · **Storybook:** Components/Form/ThemeSwitcher, Components/Layout/Header (With Theme Switcher)

## When to use

- It's already in the Footer. Also in the account menu (Header's `account-menu` slot) or a Settings page.

## When not to use

- To force a mode for one page or section: set `data-theme` on that element instead.

## Properties

| Property | Type | Default | Description |
|---|---|---|---|
| label | string | Appearance | Translated by Keston UI. |
| hideLabel | boolean | false | Label for screen readers only. |
| disabled | boolean | false |  |

The options are Light, Dark and Match device, each with an icon.

## Behaviour

- Applies at once by setting `data-theme` on `<html>`, and is remembered in this browser (`localStorage`, key `keston-theme`). Other open tabs follow.
- Call `initTheme()` in `main.ts` before mounting so the saved choice is applied before the app shows. `useTheme()` gives the current theme and `setTheme` for custom controls.
- With storage blocked (some private windows) the choice lasts until the page is closed.

## Spacing and layout

- It is a Select, so it is as wide as its container. In the Footer it's `w-44` with its label hidden.

## Accessibility

- A labelled Select ("Appearance"), so it's announced and works by keyboard like any other.
- "Match device" follows `prefers-color-scheme`, so people's system setting is respected until they choose.

## Platform adaptation

| Platform | Implementation | Differences |
|---|---|---|
| Web / desktop (Vue) | `ThemeSwitcher.vue`, `initTheme` / `useTheme` | — |
| iOS (SwiftUI) | — | Follows the system setting. |
| Android (Compose) | — | Follows the system setting. |
