import { readonly, ref, type Ref } from 'vue'

/**
 * Light, dark or following the device. Keston UI's colours switch with the
 * `data-theme` attribute on `<html>` (see theme.css, "Dark mode").
 */
export type Theme = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'keston-theme'
const themes: readonly Theme[] = ['light', 'dark', 'system']

function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && (themes as readonly string[]).includes(value)
}

// Storage can be missing or blocked (private windows, strict settings): the
// choice then lasts until the page is closed.
function readSaved(): Theme | undefined {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return isTheme(saved) ? saved : undefined
  } catch {
    return undefined
  }
}

function save(theme: Theme) {
  try {
    localStorage.setItem(STORAGE_KEY, theme)
  } catch {
    // Not saved; still applied for this page.
  }
}

// One choice for the whole page, however many switchers are showing.
const current = ref<Theme>('system')
let started = false

function apply(theme: Theme) {
  current.value = theme
  if (typeof document !== 'undefined') document.documentElement.dataset.theme = theme
}

/**
 * Applies the person's saved choice (or `fallback` if there is none) and keeps
 * other tabs in step. Call it once in main.ts, before mounting, so the page
 * doesn't flash the wrong colours:
 *
 *   initTheme()           // follows the device until someone picks
 *   initTheme('light')    // an app that starts light
 */
export function initTheme(fallback: Theme = 'system') {
  apply(readSaved() ?? fallback)
  if (started || typeof window === 'undefined') return
  started = true
  // Picked in another tab: follow it here too.
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && isTheme(event.newValue)) apply(event.newValue)
  })
}

/**
 * The current theme and a way to change it, e.g. for ThemeSwitcher. A change
 * applies at once and is remembered in this browser.
 */
export function useTheme(): { theme: Readonly<Ref<Theme>>; setTheme: (theme: Theme) => void } {
  if (!started) initTheme(isTheme(document.documentElement.dataset.theme) ? document.documentElement.dataset.theme : 'system')
  return {
    theme: readonly(current),
    setTheme(theme: Theme) {
      apply(theme)
      save(theme)
    }
  }
}
