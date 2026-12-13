import { readonly, ref, type Ref } from 'vue'

/**
 * Light, dark or following the device, plus shared colour themes across every
 * Keston app. Keston UI's colours switch via `data-theme` and
 * `data-color-theme` on `<html>` (see theme.css and palettes.css).
 *
 * Choices are shared by every Keston app: kept in cookies for `.keston.co`
 * and mirrored to localStorage for this origin / localhost.
 */
export type Theme = 'light' | 'dark' | 'system'

export const colorThemes = ['default', 'midnight', 'ocean', 'forest', 'sunset', 'rose', 'pink', 'purple', 'monochrome'] as const
export type ColorTheme = (typeof colorThemes)[number]

export interface ColorThemeSwatch {
  id: ColorTheme
  /** CSS color values for swatch previews (using light-dark() where appropriate). */
  bg: string
  surface: string
  accent: string
  accentContrast: string
}

export const colorThemeSwatches: readonly ColorThemeSwatch[] = [
  {
    id: 'default',
    bg: 'light-dark(#f5f5f5, #0a0a0a)',
    surface: 'light-dark(#ffffff, #171717)',
    accent: 'light-dark(#023750, #0369a1)',
    accentContrast: '#ffffff'
  },
  {
    id: 'midnight',
    bg: 'light-dark(#f2f3fb, #0b0d1a)',
    surface: 'light-dark(#ffffff, #13162b)',
    accent: 'light-dark(#4338ca, #5b52e8)',
    accentContrast: '#ffffff'
  },
  {
    id: 'ocean',
    bg: 'light-dark(#eff8fa, #07161c)',
    surface: 'light-dark(#ffffff, #0d222b)',
    accent: '#0e7490',
    accentContrast: '#ffffff'
  },
  {
    id: 'forest',
    bg: 'light-dark(#f1f7f3, #09150f)',
    surface: 'light-dark(#ffffff, #102118)',
    accent: '#15803d',
    accentContrast: '#ffffff'
  },
  {
    id: 'sunset',
    bg: 'light-dark(#fdf5ef, #190f0a)',
    surface: 'light-dark(#ffffff, #261710)',
    accent: '#c2410c',
    accentContrast: '#ffffff'
  },
  {
    id: 'rose',
    bg: 'light-dark(#fcf2f5, #1a0b11)',
    surface: 'light-dark(#ffffff, #26121a)',
    accent: '#be123c',
    accentContrast: '#ffffff'
  },
  {
    id: 'pink',
    bg: 'light-dark(#fdf2f7, #190a12)',
    surface: 'light-dark(#ffffff, #26101c)',
    accent: '#c81e6e',
    accentContrast: '#ffffff'
  },
  {
    id: 'purple',
    bg: 'light-dark(#f6f2fd, #120a1f)',
    surface: 'light-dark(#ffffff, #1d1130)',
    accent: 'light-dark(#7e22ce, #8b35db)',
    accentContrast: '#ffffff'
  },
  {
    id: 'monochrome',
    bg: 'light-dark(#f4f4f5, #050505)',
    surface: 'light-dark(#ffffff, #121212)',
    accent: 'light-dark(#18181b, #fafafa)',
    accentContrast: 'light-dark(#ffffff, #050505)'
  }
]

const STORAGE_KEY = 'keston-theme'
const COOKIE = 'keston-theme'
const COLOR_STORAGE_KEY = 'keston-color-theme'
const COLOR_COOKIE = 'keston-color-theme'
const themes: readonly Theme[] = ['light', 'dark', 'system']

/** The domains whose apps share one theme (the cookie is set for the whole domain). */
export const sharedThemeDomains: readonly string[] = ['keston.co']

function isTheme(value: unknown): value is Theme {
  return typeof value === 'string' && (themes as readonly string[]).includes(value)
}

export function isColorTheme(value: unknown): value is ColorTheme {
  return typeof value === 'string' && (colorThemes as readonly string[]).includes(value)
}

/** The shared domain this page is on, e.g. "keston.co" on admin.keston.co. */
export function sharedDomainFor(hostname: string, domains: readonly string[] = sharedThemeDomains): string | undefined {
  const host = hostname.toLowerCase().replace(/\.$/, '')
  return domains.find((d) => host === d || host.endsWith(`.${d}`))
}

function readCookie<T extends string>(name: string, guard: (v: unknown) => v is T): T | undefined {
  if (typeof document === 'undefined') return undefined
  try {
    const match = document.cookie.split('; ').find((c) => c.startsWith(`${name}=`))
    const value = match?.slice(name.length + 1)
    return guard(value) ? value : undefined
  } catch {
    return undefined
  }
}

function writeCookie(name: string, value: string) {
  if (typeof document === 'undefined' || typeof location === 'undefined') return
  const domain = sharedDomainFor(location.hostname)
  if (!domain) return
  try {
    const secure = location.protocol === 'https:' ? '; Secure' : ''
    document.cookie = `${name}=${value}; Domain=.${domain}; Path=/; Max-Age=31536000; SameSite=Lax${secure}`
  } catch {
    // Cookies blocked: this app still remembers it (localStorage).
  }
}

function readStored<T extends string>(key: string, guard: (v: unknown) => v is T): T | undefined {
  try {
    const saved = localStorage.getItem(key)
    return guard(saved) ? saved : undefined
  } catch {
    return undefined
  }
}

function saveValue(key: string, cookie: string, value: string) {
  writeCookie(cookie, value)
  try {
    localStorage.setItem(key, value)
  } catch {
    // Not saved; still applied for this page.
  }
}

// One choice for the whole page, however many switchers are showing.
const current = ref<Theme>('system')
const currentColor = ref<ColorTheme>('default')
let started = false

function apply(theme: Theme) {
  current.value = theme
  if (typeof document !== 'undefined') document.documentElement.dataset.theme = theme
}

function applyColor(colorTheme: ColorTheme) {
  currentColor.value = colorTheme
  if (typeof document === 'undefined') return
  if (colorTheme === 'default') delete document.documentElement.dataset.colorTheme
  else document.documentElement.dataset.colorTheme = colorTheme
}

/**
 * Applies the person's saved choice (or `fallback` / `fallbackColorTheme` if
 * none) and keeps other tabs and Keston apps in step. Call it once in main.ts,
 * before mounting, so the page doesn't flash the wrong colours:
 *
 *   initTheme()           // follows the device and keeps default palette
 *   initTheme('light')    // an app that starts light
 */
export function initTheme(fallback: Theme = 'system', fallbackColorTheme: ColorTheme = 'default') {
  apply(readCookie(COOKIE, isTheme) ?? readStored(STORAGE_KEY, isTheme) ?? fallback)
  applyColor(readCookie(COLOR_COOKIE, isColorTheme) ?? readStored(COLOR_STORAGE_KEY, isColorTheme) ?? fallbackColorTheme)
  if (started || typeof window === 'undefined') return
  started = true
  // Picked in another tab of this app: follow it here too.
  window.addEventListener('storage', (event) => {
    if (event.key === STORAGE_KEY && isTheme(event.newValue)) apply(event.newValue)
    if (event.key === COLOR_STORAGE_KEY && isColorTheme(event.newValue)) applyColor(event.newValue)
  })
  // Picked in another Keston app (the shared cookies): follow when looked at again.
  const follow = () => {
    const shared = readCookie(COOKIE, isTheme)
    if (shared && shared !== current.value) {
      apply(shared)
      try {
        localStorage.setItem(STORAGE_KEY, shared)
      } catch {
        // Fine: the cookie has it.
      }
    }
    const sharedColor = readCookie(COLOR_COOKIE, isColorTheme)
    if (sharedColor && sharedColor !== currentColor.value) {
      applyColor(sharedColor)
      try {
        localStorage.setItem(COLOR_STORAGE_KEY, sharedColor)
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
 * The current mode and colour theme and setters for them, e.g. for
 * ThemeSwitcher. Changes apply at once and are remembered across Keston apps.
 */
export function useTheme(): {
  theme: Readonly<Ref<Theme>>
  setTheme: (theme: Theme) => void
  colorTheme: Readonly<Ref<ColorTheme>>
  setColorTheme: (colorTheme: ColorTheme) => void
} {
  if (!started) {
    const elTheme = typeof document !== 'undefined' ? document.documentElement.dataset.theme : undefined
    const elColor = typeof document !== 'undefined' ? document.documentElement.dataset.colorTheme : undefined
    initTheme(isTheme(elTheme) ? elTheme : 'system', isColorTheme(elColor) ? elColor : 'default')
  }
  return {
    theme: readonly(current),
    setTheme(theme: Theme) {
      apply(theme)
      saveValue(STORAGE_KEY, COOKIE, theme)
    },
    colorTheme: readonly(currentColor),
    setColorTheme(colorTheme: ColorTheme) {
      applyColor(colorTheme)
      saveValue(COLOR_STORAGE_KEY, COLOR_COOKIE, colorTheme)
    }
  }
}
