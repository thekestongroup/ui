// Emoji, drawn the same on every device with Discord's Twemoji (the
// @discordapp/twemoji pictures), and named the way Discord names them
// (:joy:, :rofl:, :thumbsup: …).
//
// The pictures are served by the app at /emoji/<code points>.svg (see
// keston-emoji.js, the Vite plugin that copies them in). setEmojiBase()
// changes where.
import twemoji from '@discordapp/twemoji'

export interface EmojiInfo {
  /** The emoji itself, e.g. "😂". */
  emoji: string
  /** Its names, the first the main one, e.g. ["joy"] or ["thumbsup", "+1"]. */
  names: string[]
  /** Other words it's found by, e.g. "laugh". */
  keywords: string[]
  category: EmojiCategory
  /** Light to dark, for emoji that have skin tones. */
  skins?: string[]
}

export type EmojiCategory = 'people' | 'nature' | 'food' | 'activities' | 'travel' | 'objects' | 'symbols' | 'flags'
export const emojiCategories: EmojiCategory[] = ['people', 'nature', 'food', 'activities', 'travel', 'objects', 'symbols', 'flags']
// emojibase's groups: 0 smileys, 1 people (together, like Discord), 3 animals
// and nature, 4 food, 5 travel, 6 activities, 7 objects, 8 symbols, 9 flags.
const groups: EmojiCategory[] = ['people', 'people', 'people', 'nature', 'food', 'travel', 'activities', 'objects', 'symbols', 'flags']

// iPhones and iPads: Apple's own emoji, which is what people there expect
// (and what their keyboard shows). Everywhere else, Twemoji.
const appleTouch =
  typeof navigator !== 'undefined' &&
  (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))
let native = false
/**
 * Draw emoji with the device's own font instead of Twemoji (on by default on
 * iPhones and iPads). Marks the page (`<html data-emoji="native">`), so the
 * Twemoji font is left out of the theme's fonts too.
 */
export function setNativeEmoji(on: boolean) {
  native = on
  if (typeof document !== 'undefined') {
    if (on) document.documentElement.dataset.emoji = 'native'
    else delete document.documentElement.dataset.emoji
  }
}
/** Whether emoji are drawn with the device's own font (see `setNativeEmoji`). */
export const nativeEmoji = () => native
setNativeEmoji(appleTouch)

let base = '/emoji/'
/** Where the pictures are, e.g. "https://cdn.example.com/emoji/". Default "/emoji/". */
export function setEmojiBase(url: string) {
  base = url.endsWith('/') ? url : `${url}/`
}

/** The picture of an emoji. */
export function emojiUrl(emoji: string) {
  const id = emoji.includes('‍') ? emoji : emoji.replace(/️/g, '')
  return `${base}${[...id].map((c) => c.codePointAt(0)!.toString(16)).join('-')}.svg`
}

/** Text split into plain parts and emoji, for drawing the emoji as pictures. */
export function splitEmoji(text: string): Array<{ text: string; emoji?: boolean }> {
  const parts: Array<{ text: string; emoji?: boolean }> = []
  let at = 0
  twemoji.replace(text, (match: string, ...rest: unknown[]) => {
    const offset = rest[rest.length - 2] as number
    // A lone variation selector isn't an emoji.
    if (match === '️') return match
    if (offset > at) parts.push({ text: text.slice(at, offset) })
    parts.push({ text: match, emoji: true })
    at = offset + match.length
    return match
  })
  if (at < text.length) parts.push({ text: text.slice(at) })
  return parts
}

/** Whether the text is only emoji (and spaces), like Discord's big "jumbo" emoji. */
export function onlyEmoji(text: string, max = 27) {
  const parts = splitEmoji(text.trim())
  const emoji = parts.filter((p) => p.emoji).length
  return emoji > 0 && emoji <= max && parts.every((p) => p.emoji || !p.text.trim())
}

let all: Promise<EmojiInfo[]> | undefined
let byName: Map<string, EmojiInfo> | undefined

/** Every emoji (loaded the first time it's asked for, about 50 KB). */
export function loadEmoji(): Promise<EmojiInfo[]> {
  all ??= import('./data.json').then(({ default: rows }) => {
    const list = (rows as Array<[string, string[], string[], number, string[]?]>).map(([emoji, names, keywords, group, skins]) => ({
      emoji,
      names,
      keywords,
      category: groups[group] ?? 'symbols',
      skins,
    }))
    byName = new Map()
    for (const e of list) for (const n of e.names) if (!byName.has(n)) byName.set(n, e)
    return list
  })
  return all
}

/** The emoji with this name (":joy:" or "joy"), once loadEmoji() has finished. */
export function emojiNamed(name: string): EmojiInfo | undefined {
  return byName?.get(name.replace(/^:|:$/g, '').toLowerCase())
}

/**
 * Emoji for a search, best first: the name itself, names that start with it,
 * a word of a name, other words, then names that merely contain it. E.g.
 * "lau" finds :laughing:, then :joy: (a laugh).
 */
export function searchEmoji(list: EmojiInfo[], query: string, limit = Infinity): EmojiInfo[] {
  const q = query.trim().toLowerCase().replace(/^:|:$/g, '')
  if (!q) return list.slice(0, limit)
  const scored: Array<[number, EmojiInfo]> = []
  for (const e of list) {
    let score = 0
    // (A flag's two-letter code, like "jo", counts as a word: :jo should find :joy: first.)
    if (e.names.some((n) => n === q) && !(e.category === 'flags' && q.length < 3)) score = 5
    else if (e.names.some((n) => n.startsWith(q))) score = 4
    // A word of the name: "smile" finds :slight_smile:.
    else if (e.names.some((n) => n.split('_').some((w) => w.startsWith(q)))) score = 3
    else if (e.keywords.some((k) => k.startsWith(q))) score = 2
    else if (e.names.some((n) => n.includes(q))) score = 1
    if (score) scored.push([score, e])
  }
  return scored.sort((a, b) => b[0] - a[0]).slice(0, limit).map(([, e]) => e)
}

/**
 * Replaces :names: in text with their emoji (once loadEmoji() has finished),
 * e.g. "that's so funny :joy:" → "that's so funny 😂". Unknown names stay.
 */
export function replaceEmojiNames(text: string, skin?: number) {
  return text.replace(/:([a-z0-9_+-]{2,}):/gi, (whole, name: string) => {
    const e = emojiNamed(name)
    if (!e) return whole
    return skin && e.skins ? (e.skins[skin - 1] ?? e.emoji) : e.emoji
  })
}
