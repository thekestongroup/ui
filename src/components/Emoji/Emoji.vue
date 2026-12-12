<script setup lang="ts">
import { onMounted, ref, watch, type HTMLAttributes } from 'vue'
import { cn } from '../../lib/cn'
import { emojiUrl, nativeEmoji } from '../../emoji'

/**
 * One emoji, drawn with Twemoji so it looks the same on every device (like
 * Discord), or with Apple's own emoji on iPhones and iPads (`setNativeEmoji`). It's text-sized: 1.375em, sitting on the line, unless you give it
 * a size class.
 *
 * Until its picture arrives (a slow connection, or offline and never seen
 * before) it shows the device's own emoji, so there's never a blank square;
 * if the picture can't load, the device's stays. Selecting and copying it
 * copies the emoji itself.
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
const native = nativeEmoji()

const img = ref<HTMLImageElement>()
const loaded = ref(false)
watch(
  () => props.emoji,
  () => (loaded.value = false)
)
// Already on the device: showing before Vue saw it load.
onMounted(() => {
  if (img.value?.complete && img.value.naturalWidth) loaded.value = true
})
</script>

<template>
  <span
    :role="decorative ? undefined : 'img'"
    :aria-label="decorative ? undefined : (label ?? emoji)"
    :aria-hidden="decorative || undefined"
    :title="label"
    :class="cn('relative inline-block size-[1.375em] align-[-0.3em] [container-type:size]', props.class)"
  >
    <!-- The device's own emoji: seen until the picture's here, copied when selected. -->
    <span
      aria-hidden="true"
      :class="[
        'absolute inset-0 flex items-center justify-center overflow-hidden text-[82cqh] leading-none font-normal not-italic',
        // Hidden, not see-through: a colour emoji ignores text colour, and
        // the device's (a little bigger) would show round the picture's edges.
        loaded && !native && 'opacity-0'
      ]"
      >{{ emoji }}</span
    >
    <img
      v-if="!native"
      ref="img"
      :src="emojiUrl(emoji)"
      alt=""
      draggable="false"
      loading="lazy"
      :class="['pointer-events-none absolute inset-0 size-full transition-opacity duration-150 motion-reduce:transition-none', loaded ? 'opacity-100' : 'opacity-0']"
      @load="loaded = true"
      @error="loaded = false"
    />
  </span>
</template>
