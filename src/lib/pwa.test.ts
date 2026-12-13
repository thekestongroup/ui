import { afterEach, describe, expect, it, vi } from 'vitest'
import { isStandaloneDisplay, useStandalone } from './pwa'

function stubDisplayEnv(options: { standaloneNav?: boolean; matches?: Record<string, boolean> } = {}) {
  const listeners = new Map<string, Set<() => void>>()
  const state: Record<string, boolean> = { ...(options.matches ?? {}) }

  vi.stubGlobal('navigator', options.standaloneNav === undefined ? {} : { standalone: options.standaloneNav })
  vi.stubGlobal('window', {
    matchMedia: (query: string) => ({
      get matches() {
        return Boolean(state[query])
      },
      addEventListener: (event: string, fn: () => void) => {
        if (event !== 'change') return
        let set = listeners.get(query)
        if (!set) {
          set = new Set()
          listeners.set(query, set)
        }
        set.add(fn)
      }
    })
  })

  return {
    setMatch(query: string, value: boolean) {
      state[query] = value
      for (const fn of listeners.get(query) ?? []) fn()
    }
  }
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('isStandaloneDisplay', () => {
  it('returns false in normal browser mode', () => {
    stubDisplayEnv()
    expect(isStandaloneDisplay()).toBe(false)
  })

  it('returns true when display-mode standalone, window-controls-overlay, or fullscreen matches', () => {
    stubDisplayEnv({ matches: { '(display-mode: standalone)': true } })
    expect(isStandaloneDisplay()).toBe(true)

    stubDisplayEnv({ matches: { '(display-mode: window-controls-overlay)': true } })
    expect(isStandaloneDisplay()).toBe(true)

    stubDisplayEnv({ matches: { '(display-mode: fullscreen)': true } })
    expect(isStandaloneDisplay()).toBe(true)
  })

  it('returns true when iOS navigator.standalone is true', () => {
    stubDisplayEnv({ standaloneNav: true })
    expect(isStandaloneDisplay()).toBe(true)
  })
})

describe('useStandalone', () => {
  it('reacts to matchMedia change events', () => {
    const env = stubDisplayEnv()
    const standalone = useStandalone()
    expect(standalone.value).toBe(false)

    env.setMatch('(display-mode: standalone)', true)
    expect(standalone.value).toBe(true)

    env.setMatch('(display-mode: standalone)', false)
    expect(standalone.value).toBe(false)
  })
})
