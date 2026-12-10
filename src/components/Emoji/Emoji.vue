<script setup lang="ts">
import { type HTMLAttributes } from 'vue'
import { cn } from '../../lib/cn'
import { emojiUrl } from '../../emoji'

/**
 * One emoji, drawn with Twemoji so it looks the same on every device (like
 * Discord). It's text-sized: 1.375em, sitting on the line, unless you give it
 * a size class.
 */
export interface EmojiProps {
  /** The emoji, e.g. "😂". */
  emoji: string
  /** Its name, read by screen readers and shown on hover, e.g. ":joy:". Default: the emoji. */
  label?: string
  /** Only decoration (the text around it says what it is): hidden from screen readers. */
  decorative?: boolean
  class?: HTMLAttributes['class']
}

const props = defineProps<EmojiProps>()
</script>

<template>
  <img
    :src="emojiUrl(emoji)"
    :alt="decorative ? '' : emoji"
    :aria-label="decorative ? undefined : (label ?? undefined)"
    :title="label"
    draggable="false"
    loading="lazy"
    :class="cn('inline-block size-[1.375em] align-[-0.3em] select-text', props.class)"
  />
</template>
