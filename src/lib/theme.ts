import { readonly, ref, type Ref } from 'vue'

/**
 * Light, dark or following the device. Keston UI's colours switch with the
 * `data-theme` attribute on `<html>` (see theme.css, "Dark mode").
 *
 * The choice is shared by every Keston app: it's kept in a cookie for the
 * whole Keston domain (e.g. `.keston.co`), so picking Dark in Keston Admin
 * makes Keston ID dark too. Each app also keeps it in its own localStorage,
 * which is all there is on other hosts (e.g. localhost).
 */
export type Theme = 'light' | 'dark' | 'system'

const STORAGE_KEY = 'keston-theme'
const COOKIE = 'keston-theme'
const themes: readonly Theme[] = ['light', 'dark', 'system']

/** The domains whose apps share one theme (the cookie is set for the whole domain). */
export const sharedThemeDomains: readonly string[] = ['keston.co']

function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && (themes as readonly string[]).includes(value)
}

/** The shared domain this page is on, e.g. "keston.co" on admin.keston.co. */
export function sharedDomainFor(hostname: string, domains: readonly string[] = sharedThemeDomains): string | undefined {
  const host = hostname.toLowerCase().replace(/\.$/, '')
  return domains.find((d) => host === d || host.endsWith(`.${d}`))
}

function readCookie(): Theme | undefined {
  if (typeof document === 'undefined') return undefined
  try {
    const match = document.cookie.split('; ').find((c) => c.startsWith(`${COOKIE}=`))
    const value = match?.slice(COOKIE.length + 1)
    return isTheme(value) ? value : undefined
  } catch {
    return undefined
  }
}

function writeCookie(theme: Theme) {
  if (typeof document === 'undefined' || typeof location === 'undefined') return
  const domain = sharedDomainFor(location.hostname)
  if (!domain) return
  try {
    const secure = location.protocol === 'https:' ? '; Secure' : ''
    // A year; re-saved each time someone picks.
    document.cookie = `${COOKIE}=${theme}; Domain=.${domain}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`
  } catch {
    // Cookies blocked: this app still remembers it (localStorage).
  }
}

// Storage can be missing or blocked (private windows, strict settings): the
// choice then lasts until the page is closed.
function readStored(): Theme | undefined {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return isTheme(saved) ? saved : undefined
  } catch {
    return undefined
  }
}

// The shared choice wins: it's the one picked most recently in any Keston app.
function readSaved(): Theme | undefined {
  return readCookie() ?? readStored()
}

function save(theme: Theme) {
  writeCookie(theme)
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
 * other tabs and Keston apps in step. Call it once in main.ts, before
 * mounting, so the page doesn't flash the wrong colours:
 *
 *   initTheme()           // follows the device until someone picks
 *   initTheme('light')    // an app that starts light
 */
export function initTheme(fallback: Theme = 'system') {
  apply(readSaved() ?? fallback)
  if (started || typeof window === 'undefined') return
  started = true
  // Picked in another tab of this app: follow it here too.
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && isTheme(event.newValue)) apply(event.newValue)
  })
  // Picked in another Keston app (the shared cookie): follow it when this
  // tab is looked at again. Browsers don't announce cookie changes.
  const follow = () => {
    const shared = readCookie()
    if (shared && shared !== current.value) {
      apply(shared)
      try {
        localStorage.setItem(STORAGE_KEY, shared)
      } catch {
        // Fine: the cookie has it.
      }
    }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') follow()
  })
  window.addEventListener('focus', follow)
}

/**
 * The current theme and a way to change it, e.g. for ThemeSwitcher. A change
 * applies at once and is remembered in this browser, for every Keston app.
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
