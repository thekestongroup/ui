<script setup lang="ts">
import type { HTMLAttributes } from 'vue'
import { cn } from '../../lib/cn'

/**
 * Long-form text written as plain HTML: privacy policies, terms, help
 * articles, release notes. Gives headings, paragraphs, lists, links, quotes,
 * code and tables Keston's look without a class on each, at a readable line
 * length (about 65 characters).
 *
 * Headings follow the guide's scale: h1 text-2xl (when the page has no
 * PageHeader), h2 text-lg, h3 text-base, h4 text-sm. Links look and behave
 * like Link (Keston blue, underlined, focus ring); use Link itself for
 * links that open in a new tab, so they get its icon and screen-reader text.
 *
 * Not for app screens: those are built from components.
 */
export interface ProseProps {
  /** The text size. base (default) for reading pages, sm in a panel or card. */
  size?: 'sm' | 'base'
  class?: HTMLAttributes['class']
}

const props = withDefaults(defineProps<ProseProps>(), { size: 'base' })

const prose = [
  'max-w-prose text-ink [&>*+*]:mt-4',
  // Headings: space above to separate sections, less below to tie them to their text.
  '[&_h1]:text-2xl [&_h1]:font-bold',
  '[&_h2]:mt-10 [&_h2]:text-lg [&_h2]:font-bold [&_h2+*]:mt-2',
  '[&_h3]:mt-8 [&_h3]:text-base [&_h3]:font-bold [&_h3+*]:mt-2',
  '[&_h4]:mt-6 [&_h4]:text-sm [&_h4]:font-bold [&_h4+*]:mt-1',
  // Lists.
  '[&_ul]:list-disc [&_ol]:list-decimal [&_ul,&_ol]:pl-6 [&_li+li]:mt-1 [&_li::marker]:text-ink/55',
  // Links, as Link.
  '[&_a]:text-primary-fg [&_a]:underline [&_a]:underline-offset-2 [&_a]:rounded-sm',
  '[&_a]:outline-2 [&_a]:outline-offset-1 [&_a]:outline-transparent [&_a:focus-visible]:outline-focus',
  // Quotes, code, rules, small print.
  '[&_blockquote]:border-l-2 [&_blockquote]:border-ink/10 [&_blockquote]:pl-4 [&_blockquote]:text-ink/65',
  '[&_code]:rounded-sm [&_code]:bg-surface-muted [&_code]:px-1 [&_code]:font-mono [&_code]:text-[0.875em]',
  '[&_hr]:border-ink/10 [&_small]:text-ink/65 [&_strong]:font-bold',
  // Tables: lines between rows, headings quieter.
  '[&_table]:w-full [&_table]:text-left [&_table]:text-sm [&_th]:py-2 [&_th]:pr-4 [&_th]:font-normal [&_th]:text-ink/65',
  '[&_td]:py-2 [&_td]:pr-4 [&_tr]:border-b [&_tr]:border-ink/10'
]

const sizes = { sm: 'text-sm leading-relaxed', base: 'text-base leading-relaxed' }
</script>

<template>
  <div :class="cn(prose, sizes[size], props.class)">
    <slot />
  </div>
</template>
