// A Vite plugin that serves Twemoji's pictures at /emoji/ (from
// @discordapp/twemoji) while developing, and copies them into the build.
// Plain JavaScript so a Vite config can load it straight from the package.
//
//   import { kestonEmoji } from '@thekestongroup/ui/vite-emoji'
//   export default defineConfig({ plugins: [vue(), kestonEmoji()] })
import { createReadStream, existsSync, readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

/** @param {{ path?: string }} [options] path: where they're served, default "emoji". */
export function kestonEmoji(options = {}) {
  const path = (options.path ?? 'emoji').replace(/^\/|\/$/g, '')
  const require = createRequire(import.meta.url)
  const dir = join(dirname(require.resolve('@discordapp/twemoji/package.json')), 'dist/svg')
  return {
    name: 'keston-emoji',
    configureServer(server) {
      server.middlewares.use(`/${path}/`, (req, res, next) => {
        const name = decodeURIComponent((req.url ?? '').split('?')[0].replace(/^\//, ''))
        if (!/^[0-9a-f-]+\.svg$/.test(name) || !existsSync(join(dir, name))) return next()
        res.setHeader('Content-Type', 'image/svg+xml')
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
        createReadStream(join(dir, name)).pipe(res)
      })
    },
    generateBundle() {
      for (const name of readdirSync(dir)) {
        if (name.endsWith('.svg')) this.emitFile({ type: 'asset', fileName: `${path}/${name}`, source: readFileSync(join(dir, name)) })
      }
    },
  }
}
