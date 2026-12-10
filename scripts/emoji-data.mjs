// Makes src/emoji/data.json: every emoji Twemoji draws, with Discord's names
// (:joy:, :rofl:, :thumbsup: … from JoyPixels, as Discord uses), search
// words, category and skin tones. Run after updating emojibase-data or
// @discordapp/twemoji:  node scripts/emoji-data.mjs
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'

const require = createRequire(import.meta.url)
const emoji = require('emojibase-data/en/compact.json')
const names = require('emojibase-data/en/shortcodes/joypixels.json')
const cldr = require('emojibase-data/en/shortcodes/cldr.json')
const svg = join(dirname(require.resolve('@discordapp/twemoji/package.json')), 'dist/svg')

// Twemoji's file name: the code points, without FE0F unless it's a ZWJ sequence.
const file = (u) => [...(u.includes('‍') ? u : u.replace(/️/g, ''))].map((c) => c.codePointAt(0).toString(16)).join('-')
const drawn = (u) => existsSync(join(svg, `${file(u)}.svg`))
const list = (v) => (v === undefined ? [] : Array.isArray(v) ? v : [v])

const out = []
for (const e of emoji) {
  // Group 2 is the skin-tone swatches on their own; no group: regional letters.
  if (e.group === undefined || e.group === 2 || !drawn(e.unicode)) continue
  const n = list(names[e.hexcode])
  if (!n.length) n.push(...list(cldr[e.hexcode]))
  if (!n.length) continue
  const words = [...new Set([...e.label.toLowerCase().split(/[^a-z0-9]+/), ...(e.tags ?? [])])].filter((w) => w && !n.includes(w))
  const row = [e.unicode, n, words, e.group]
  // One tone each (people with several tones, like couples, keep the default).
  const skins = (e.skins ?? []).filter((s) => !s.label.includes(',')).map((s) => s.unicode).filter(drawn)
  if (skins.length === 5) row.push(skins)
  out.push(row)
}
const to = new URL('../src/emoji/data.json', import.meta.url)
writeFileSync(to, JSON.stringify(out))
console.log(`${out.length} emoji, ${(readFileSync(to).length / 1024).toFixed(0)} KB`)
