<script setup lang="ts">
import { computed } from 'vue'
import { onlyEmoji, splitEmoji } from '../../emoji'
import Emoji from '../Emoji/Emoji.vue'

/**
 * Text with its emoji drawn as Twemoji pictures, so they look the same on
 * every device. Only emoji (up to 27, like Discord) are drawn big.
 * The text itself is unchanged.
 */
export interface EmojiTextProps {
  text: string
  /** Draw a message of only emoji big ("jumbo"). Default true. */
  jumbo?: boolean
}

const props = withDefaults(defineProps<EmojiTextProps>(), { jumbo: true })
const parts = computed(() => splitEmoji(props.text))
const big = computed(() => props.jumbo && onlyEmoji(props.text))
</script>

<template>
  <template v-for="(p, i) in parts" :key="i">
    <Emoji v-if="p.emoji" :emoji="p.text" :class="big ? 'size-12 align-middle' : undefined" /><template v-else>{{ p.text }}</template>
  </template>
</template>
