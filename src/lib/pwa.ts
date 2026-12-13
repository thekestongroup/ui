import { readonly, ref, type Ref } from 'vue'

const DISPLAY_MODE_QUERIES = [
  '(display-mode: standalone)',
  '(display-mode: window-controls-overlay)',
  '(display-mode: fullscreen)'
] as const

/**
 * True when the app is running in an installed PWA window (standalone,
 * window-controls-overlay, or fullscreen display mode, or iOS
 * `navigator.standalone`).
 */
export function isStandaloneDisplay(): boolean {
  if (typeof window === 'undefined') return false
  const nav = typeof navigator !== 'undefined' ? (navigator as Navigator & { standalone?: boolean }) : undefined
  if (nav?.standalone === true) return true
  if (typeof window.matchMedia !== 'function') return false
  return DISPLAY_MODE_QUERIES.some((query) => window.matchMedia(query).matches)
}

let standaloneRef: Ref<boolean> | undefined
const listenedWindows = new WeakSet<object>()

/**
 * Reactive indicator for whether the app is running in installed PWA
 * standalone mode. Updates automatically if display mode changes.
 */
export function useStandalone(): Readonly<Ref<boolean>> {
  standaloneRef ??= ref(false)
  standaloneRef.value = isStandaloneDisplay()

  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function' && !listenedWindows.has(window)) {
    listenedWindows.add(window)
    const update = () => {
      if (standaloneRef) standaloneRef.value = isStandaloneDisplay()
    }
    for (const query of DISPLAY_MODE_QUERIES) {
      const mq = window.matchMedia(query)
      if (typeof mq.addEventListener === 'function') mq.addEventListener('change', update)
    }
  }

  return readonly(standaloneRef)
}
