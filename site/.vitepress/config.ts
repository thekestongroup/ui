import { defineConfig } from 'vitepress'
import { groups, libraryComponents } from './library'
import { writeMarkdownExports } from './markdown'

// Where the site is served from: its own domain, ui.keston.co, on GitHub
// Pages (site/public/CNAME). Set DOCS_BASE (e.g. /ui/) and DOCS_URL to serve
// it from a sub-path instead.
const base = process.env.DOCS_BASE ?? '/'
const siteUrl = process.env.DOCS_URL ?? 'https://ui.keston.co'

const components = libraryComponents()

export default defineConfig({
  title: 'Keston UI',
  description: 'The component library for every Keston product.',
  base,
  lang: 'en-GB',
  cleanUrls: true,
  lastUpdated: true,
  // Keston has no dark theme (yet), so the site is light only.
  appearance: false,
  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: `${base}keston-ui-app-icon.svg` }],
    // Points AI tools at the Markdown version of the docs.
    ['link', { rel: 'alternate', type: 'text/plain', title: 'llms.txt', href: `${base}llms.txt` }],
  ],

  // Markdown copies of every page (add .md to any URL), plus llms.txt and
  // llms-full.txt, for AI tools. See markdown.ts.
  buildEnd(siteConfig) {
    writeMarkdownExports(siteConfig.outDir, siteUrl)
  },

  themeConfig: {
    logo: '/keston-favicon.svg',
    siteTitle: 'Keston UI',

    nav: [
      { text: 'Guide', link: '/guide/getting-started', activeMatch: '/guide/' },
      { text: 'Patterns', link: '/patterns/', activeMatch: '/patterns/' },
      { text: 'Components', link: `/components/${components[0]?.slug ?? ''}`, activeMatch: '/components/' },
      // Storybook is a separate app published next to the site, so link to it
      // by full address (the site's own router would look for a page).
      { text: 'Storybook', link: `${siteUrl}/storybook/` },
      { text: 'Changelog', link: '/changelog' },
    ],

    sidebar: {
      '/guide/': [
        {
          text: 'Guide',
          items: [
            { text: 'Getting started', link: '/guide/getting-started' },
            { text: 'Guidelines', link: '/guide/guidelines' },
            { text: 'Colours', link: '/guide/colours' },
            { text: 'Typography', link: '/guide/typography' },
            { text: 'Languages', link: '/guide/languages' },
          ],
        },
      ],
      '/patterns/': [
        {
          text: 'Patterns',
          items: [
            { text: 'Overview', link: '/patterns/' },
            { text: 'Page layouts', link: '/patterns/page-layouts' },
            { text: 'Saving', link: '/patterns/saving' },
            { text: 'Confirm or undo', link: '/patterns/confirm-or-undo' },
            { text: 'Loading, empty and errors', link: '/patterns/loading-empty-errors' },
            { text: 'Slideover or page', link: '/patterns/slideover-or-page' },
            { text: 'Filtering lists', link: '/patterns/filtering-lists' },
            { text: 'Telling people things', link: '/patterns/feedback' },
          ],
        },
      ],
      '/components/': groups.map((group) => ({
        text: group,
        items: components.filter((c) => c.group === group).map((c) => ({ text: c.name, link: `/components/${c.slug}` })),
      })),
    },

    search: { provider: 'local' },
    outline: { level: [2, 3], label: 'On this page' },
    socialLinks: [{ icon: 'github', link: 'https://github.com/thekestongroup/ui' }],
    editLink: {
      pattern: 'https://github.com/thekestongroup/ui/edit/main/site/:path',
      text: 'Edit this page on GitHub',
    },
    footer: {
      message: 'Released under the PolyForm Noncommercial License 1.0.0.',
      copyright: 'Copyright © The Keston Group',
    },
  },
})
