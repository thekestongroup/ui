import { setup, type Preview } from '@storybook/vue3-vite'
import './preview.css'
import { createKestonI18n } from '../src/i18n/index.ts'
import { kestonTheme } from './theme.ts'
import { setEmojiBase } from '../src/emoji/index.ts'

// Twemoji's pictures sit beside the stories (see main.ts), wherever the docs are hosted.
setEmojiBase('emoji/')

// Keston UI's components take their words from vue-i18n, like any Keston app.
setup((app) => {
  app.use(createKestonI18n())
})

const preview: Preview = {
  // Light / dark mode, switched from the toolbar. Sets data-theme on <html>,
  // the same switch apps use (see "Dark mode" in theme.css).
  globalTypes: {
    theme: {
      description: 'Colour mode',
      toolbar: {
        title: 'Theme',
        icon: 'mirror',
        items: [
          { value: 'light', title: 'Light', icon: 'sun' },
          { value: 'dark', title: 'Dark', icon: 'moon' },
          { value: 'system', title: 'System', icon: 'browser' },
        ],
        dynamicTitle: true,
      },
    },
  },
  // The accessibility tests (pnpm test:a11y) run once per mode, picked with
  // VITE_THEME; Storybook itself starts light.
  initialGlobals: { theme: import.meta.env.VITE_THEME ?? 'light' },
  decorators: [
    (story, context) => {
      document.documentElement.dataset.theme = String(context.globals.theme ?? 'light')
      return story()
    },
  ],
  parameters: {
    // Docs pages in Keston's colours and Lato, like the rest of the site.
    docs: { theme: kestonTheme },
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      // Accessibility problems fail the story's test (pnpm test:a11y, and CI
      // on every pull request), and show in the panel.
      test: 'error',
      // WCAG doesn't require contrast for disabled controls (1.4.3, "part
      // of an inactive user interface component"). Components mark disabled
      // areas with data-disabled, so their faded text is skipped.
      config: {
        rules: [{ id: 'color-contrast', selector: '*:not([data-disabled], [data-disabled] *)' }],
      },
    },
    options: {
      // Components are grouped like Nuxt UI's, in this order. Within a group
      // they're alphabetical; each component's stories keep the order they're
      // written in. Storybook reads this function as plain JavaScript, so it
      // must be self-contained and have no type annotations.
      // @ts-expect-error: a and b are story entries ({ title, … }).
      storySort: (a, b) => {
        const order = [
          'Introduction',
          'Components/Layout',
          'Components/Element',
          'Components/Form',
          'Components/Data',
          'Components/Navigation',
          'Components/Overlay',
          'Examples',
        ]
        const rank = [a.title, b.title].map((title) => {
          const i = order.findIndex((prefix) => title === prefix || title.startsWith(`${prefix}/`))
          return i === -1 ? order.length : i
        })
        return rank[0] - rank[1] || (a.title === b.title ? 0 : a.title.localeCompare(b.title))
      },
    },
  },
}

export default preview
