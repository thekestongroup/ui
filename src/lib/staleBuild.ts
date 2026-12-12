/**
 * Minimal structural router contract so `@thekestongroup/ui` stays free of a
 * direct `vue-router` dependency.
 */
export interface StaleBuildRouter {
  onError(handler: (error: unknown, to: { fullPath: string }) => unknown): unknown
}

/**
 * Reloads the page when a newly deployed build removes old hashed chunks
 * (`vite:preloadError` or dynamic import navigation failure), throttled to at
 * most once per minute via `sessionStorage` so a real outage cannot loop.
 */
export function reloadOnStaleBuild(router: StaleBuildRouter) {
  const KEY = 'keston-stale-build-reload'
  const reload = (to?: string) => {
    try {
      const last = Number(sessionStorage.getItem(KEY) ?? 0)
      if (Date.now() - last < 60_000) return false
      sessionStorage.setItem(KEY, String(Date.now()))
    } catch {
      // No storage: reload anyway.
    }
    if (to) window.location.assign(to)
    else window.location.reload()
    return true
  }
  window.addEventListener('vite:preloadError', (event) => {
    if (reload()) event.preventDefault()
  })
  router.onError((error, to) => {
    const message = error instanceof Error ? error.message : String(error)
    if (/dynamically imported module|Importing a module script failed|error loading dynamically|MIME type/i.test(message)) {
      reload(to.fullPath)
    }
  })
}
