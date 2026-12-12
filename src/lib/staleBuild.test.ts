import { beforeEach, describe, expect, it, vi } from 'vitest'
import { reloadOnStaleBuild } from './staleBuild'

describe('reloadOnStaleBuild', () => {
  let listeners: Record<string, ((event: { preventDefault: () => void }) => void)[]>
  let onErrorCb: ((error: unknown, to: { fullPath: string }) => void) | undefined
  let assignMock: ReturnType<typeof vi.fn>
  let reloadMock: ReturnType<typeof vi.fn>
  let store: Record<string, string>

  beforeEach(() => {
    listeners = {}
    onErrorCb = undefined
    assignMock = vi.fn()
    reloadMock = vi.fn()
    store = {}
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => store[k] ?? null,
      setItem: (k: string, v: string) => {
        store[k] = v
      },
    })
    vi.stubGlobal('window', {
      addEventListener: (type: string, cb: (event: { preventDefault: () => void }) => void) => {
        listeners[type] ??= []
        listeners[type].push(cb)
      },
      location: { assign: assignMock, reload: reloadMock },
    })
  })

  it('reloads once per minute on vite:preloadError and dynamic import failures', () => {
    reloadOnStaleBuild({
      onError(cb) {
        onErrorCb = cb
      },
    })

    const preventDefault = vi.fn()
    listeners['vite:preloadError']?.[0]?.({ preventDefault })
    expect(reloadMock).toHaveBeenCalledTimes(1)
    expect(preventDefault).toHaveBeenCalledTimes(1)

    // Throttled within 60 seconds.
    onErrorCb?.(new Error('Failed to fetch dynamically imported module'), { fullPath: '/next' })
    expect(assignMock).not.toHaveBeenCalled()

    // Once throttle window passes, router error assigns target path.
    store['keston-stale-build-reload'] = String(Date.now() - 61_000)
    onErrorCb?.(new Error('Importing a module script failed'), { fullPath: '/next' })
    expect(assignMock).toHaveBeenCalledWith('/next')
  })

  it('ignores non-chunk router errors', () => {
    reloadOnStaleBuild({
      onError(cb) {
        onErrorCb = cb
      },
    })
    onErrorCb?.(new Error('Network timeout'), { fullPath: '/home' })
    expect(assignMock).not.toHaveBeenCalled()
    expect(reloadMock).not.toHaveBeenCalled()
  })
})
