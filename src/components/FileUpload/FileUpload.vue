<script setup lang="ts">
import { computed, ref, type HTMLAttributes } from 'vue'
import { useI18n } from 'vue-i18n'
import { FileUp, Upload } from '@lucide/vue'
import { cn } from '../../lib/cn'
import Button, { type ButtonProps } from '../Button/Button.vue'

/**
 * Choosing files to upload: a Button that opens the device's file picker
 * and, with `drop`, a dashed area around it that files can be dragged onto.
 * Emits `select` with the chosen files (only ones `accept` allows; just the
 * first unless `multiple`). It doesn't upload anything itself.
 *
 * The button is always there, so it works by keyboard, on touch screens and
 * with screen readers; dropping is a shortcut for mouse users.
 *
 * Slots: default (in the drop area above the button, e.g. the chosen file's
 * name; replaces the description), leading (the button's icon).
 */
export interface FileUploadProps {
  /** The button's text. Default "Choose a file" (or "Choose files" with `multiple`). */
  label?: string
  /** File types to allow, as for `<input accept>`: ".csv,text/csv", "image/*". */
  accept?: string
  multiple?: boolean
  /** Show a drop area around the button. */
  drop?: boolean
  /** Text in the drop area. Default "Drop a file here, or choose one." */
  description?: string
  disabled?: boolean
  /** The button's look; default basic. */
  variant?: ButtonProps['variant']
  size?: ButtonProps['size']
  /** Button status, e.g. `loading` while the chosen file uploads. */
  status?: ButtonProps['status']
  /** Text beside the spinner while `status` is loading, e.g. "Uploading…". */
  loadingText?: string
  class?: HTMLAttributes['class']
}

const { t } = useI18n()
const props = withDefaults(defineProps<FileUploadProps>(), {
  variant: 'basic',
  size: 'md',
  status: 'idle'
})

const emit = defineEmits<{
  /** Files were chosen or dropped. */
  select: [files: File[]]
}>()

defineSlots<{
  default?(): unknown
  leading?(): unknown
}>()

const input = ref<HTMLInputElement>()

const buttonLabel = computed(() => props.label ?? (props.multiple ? t('ui.fileUpload.chooseFiles') : t('ui.fileUpload.chooseFile')))
const dropText = computed(() => props.description ?? (props.multiple ? t('ui.fileUpload.dropFiles') : t('ui.fileUpload.dropFile')))

// The same check the file picker does, for dropped files: an extension
// (".csv"), an exact type ("text/csv") or a family ("image/*").
function allowed(file: File) {
  if (!props.accept) return true
  const name = file.name.toLowerCase()
  const type = file.type.toLowerCase()
  return props.accept.split(',').some((raw) => {
    const rule = raw.trim().toLowerCase()
    if (!rule) return false
    if (rule.startsWith('.')) return name.endsWith(rule)
    if (rule.endsWith('/*')) return type.startsWith(rule.slice(0, -1))
    return type === rule
  })
}

function choose(list: FileList | null | undefined) {
  const files = Array.from(list ?? []).filter(allowed)
  if (!files.length) return
  emit('select', props.multiple ? files : files.slice(0, 1))
}

function open() {
  if (!props.disabled) input.value?.click()
}

function onPick(event: Event) {
  const target = event.target as HTMLInputElement
  choose(target.files)
  // Clear it, so choosing the same file again still counts.
  target.value = ''
}

// Dragging over the area. A counter, not a flag: dragenter / dragleave fire
// for every child the pointer crosses.
const over = ref(0)
const dragging = computed(() => over.value > 0)

function onDragEnter() {
  if (!props.disabled) over.value++
}
function onDragLeave() {
  over.value = Math.max(0, over.value - 1)
}
function onDrop(event: DragEvent) {
  over.value = 0
  if (!props.disabled) choose(event.dataTransfer?.files)
}
</script>

<template>
  <!-- One root: the drop area, or just a wrapper round the button. The real
       file input sits inside it, hidden: the Button opens it. -->
  <div
    :data-disabled="disabled || undefined"
    :class="cn(
      drop
        ? ['flex flex-col items-center gap-3 rounded-lg border-2 border-dashed p-8 text-center transition-colors', dragging ? 'border-primary bg-primary/5' : 'border-ink/25', disabled && 'opacity-40']
        : 'inline-flex',
      props.class
    )"
    @dragenter.prevent="drop && onDragEnter()"
    @dragover.prevent
    @dragleave="drop && onDragLeave()"
    @drop.prevent="drop && onDrop($event)"
  >
    <template v-if="drop">
      <FileUp class="size-8 text-primary-fg" aria-hidden="true" />
      <slot>
        <p class="text-sm text-ink/65">{{ dropText }}</p>
      </slot>
    </template>
    <Button :variant="variant" :size="size" :status="status" :loading-text="loadingText" :disabled="disabled" @click="open">
      <template #leading><slot name="leading"><Upload /></slot></template>
      {{ buttonLabel }}
    </Button>
    <input
      ref="input"
      type="file"
      class="sr-only"
      tabindex="-1"
      aria-hidden="true"
      :accept="accept"
      :multiple="multiple"
      :disabled="disabled"
      @change="onPick"
    />
  </div>
</template>
