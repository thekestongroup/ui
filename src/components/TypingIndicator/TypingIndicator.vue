<script setup lang="ts">
import EmojiText from '../EmojiText/EmojiText.vue'
import { I18nT } from 'vue-i18n'
import { computed, type HTMLAttributes } from 'vue'
import { cn } from '../../lib/cn'

/**
 * Who's typing in a chat, like Discord: three bouncing dots and "**Sam** is
 * typing…", "**Sam** and **Bo** are typing…", up to three names, then
 * "Several people are typing…". Put it just under the message box.
 *
 * It keeps its height when nobody's typing, so the page doesn't jump as
 * people start and stop. Screen readers hear it as it changes.
 */
export interface TypingIndicatorProps {
  /** The names of who's typing (not you), first to start first. Empty: nobody. */
  names: string[]
  class?: HTMLAttributes['class']
}

const props = defineProps<TypingIndicatorProps>()

const keypath = computed(() => {
  const n = props.names.length
  if (n > 3) return 'ui.typingIndicator.many'
  return `ui.typingIndicator.${['one', 'two', 'three'][n - 1] ?? 'one'}`
})
const slots = computed(() => (['a', 'b', 'c'] as const).slice(0, Math.min(props.names.length, 3)))
</script>

<template>
  <div
    role="status"
    :class="cn('flex h-5 min-w-0 items-center gap-1.5 text-xs text-ink/65', props.class)"
  >
    <template v-if="names.length">
      <span class="flex shrink-0 items-center gap-0.5" aria-hidden="true">
        <span
          v-for="i in 3"
          :key="i"
          class="size-1.5 animate-typing-dot rounded-full bg-current motion-reduce:animate-none"
          :style="{ animationDelay: `${(i - 1) * 150}ms` }"
        />
      </span>
      <I18nT :keypath="keypath" scope="global" tag="span" class="truncate">
        <template v-for="(slot, i) in slots" :key="slot" #[slot]>
          <strong class="font-semibold text-ink"><EmojiText :text="names[i] ?? ''" :jumbo="false" /></strong>
        </template>
      </I18nT>
    </template>
  </div>
</template>
