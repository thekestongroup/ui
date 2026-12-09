<script setup lang="ts">
import { computed, onMounted, ref, watch, type HTMLAttributes } from 'vue'
import { cn } from '../../lib/cn'
import { thumbHashBytes, thumbHashRatio, thumbHashToDataURL } from '../../lib/thumbhash'

/**
 * A picture that keeps its space, and shows a very blurry version of itself
 * while it loads, like it's badly out of focus; when it's loaded, the blur
 * fades away (straight away with reduced motion, or if it was already
 * loaded).
 *
 * The blurry version comes from `placeholder`, a ThumbHash (about 25 bytes
 * of base64 the server makes from the picture). Without one, the space is a
 * plain muted colour.
 *
 * Leave `src` out to hold the picture back (e.g. to save data): the blurry
 * version shows, with whatever's in the default slot over it, such as a
 * "Show picture" button.
 */
export interface PictureProps {
  /** The picture. Leave out to show only the blurry version (and the slot). */
  src?: string
  srcset?: string
  sizes?: string
  /** What it shows. '' if it's only decoration. */
  alt: string
  /** Its size in pixels, if known: the space is kept at its shape before it loads. */
  width?: number
  height?: number
  /** A ThumbHash of it (base64), for the blurry version. */
  placeholder?: string
  /** cover (default): fills the space, cropped if need be. contain: all of it shows. */
  fit?: 'cover' | 'contain'
  loading?: 'lazy' | 'eager'
  class?: HTMLAttributes['class']
  /** Classes for the <img> itself. */
  ui?: { image?: HTMLAttributes['class'] }
}

const props = withDefaults(defineProps<PictureProps>(), { fit: 'cover', loading: 'lazy' })
const emit = defineEmits<{ load: [event: Event]; error: [event: Event] }>()

const blur = computed(() => (props.placeholder ? thumbHashToDataURL(props.placeholder) : undefined))

// Its shape: its own size, or roughly, the ThumbHash's.
const ratio = computed(() => {
  if (props.width && props.height) return `${props.width} / ${props.height}`
  const hash = props.placeholder ? thumbHashBytes(props.placeholder) : undefined
  return hash ? String(thumbHashRatio(hash)) : undefined
})

// loaded: the blur fades. gone: it's faded (and is taken away).
const img = ref<HTMLImageElement>()
const loaded = ref(false)
const gone = ref(false)
let timer: ReturnType<typeof setTimeout> | undefined

function onLoad(event: Event) {
  loaded.value = true
  clearTimeout(timer)
  timer = setTimeout(() => (gone.value = true), 700)
  emit('load', event)
}

watch(
  () => props.src,
  () => {
    loaded.value = false
    gone.value = false
  },
)

// Already there (it was cached): no fade.
onMounted(() => {
  if (img.value?.complete && img.value.naturalWidth > 0) {
    loaded.value = true
    gone.value = true
  }
})
</script>

<template>
  <div :class="cn('relative isolate overflow-hidden bg-surface-muted', props.class)" :style="{ aspectRatio: ratio }">
    <img
      v-if="src"
      ref="img"
      :src="src"
      :srcset="srcset"
      :sizes="sizes"
      :alt="alt"
      :width="width"
      :height="height"
      :loading="loading"
      decoding="async"
      :class="cn('block size-full', fit === 'cover' ? 'object-cover' : 'object-contain', ui?.image)"
      @load="onLoad"
      @error="(e) => emit('error', e)"
    >
    <img
      v-if="blur && !gone"
      :src="blur"
      alt=""
      aria-hidden="true"
      :class="[
        'pointer-events-none absolute inset-0 size-full scale-110 object-cover blur-xl transition-opacity duration-500 ease-out motion-reduce:transition-none',
        loaded && 'opacity-0',
      ]"
    >
    <div v-if="$slots.default" class="absolute inset-0 flex items-center justify-center p-2">
      <slot />
    </div>
  </div>
</template>
