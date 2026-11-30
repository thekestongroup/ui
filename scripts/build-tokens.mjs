#!/usr/bin/env node
// Generates the colour tokens for native apps from src/styles/theme.css, so
// iOS and Android use exactly the web's values:
//
//   tokens/tokens.json        every colour, light and dark, as hex
//   tokens/KestonColors.swift SwiftUI: Color.keston.ink etc., switching with the system
//   tokens/KestonColors.kt    Jetpack Compose: KestonLightColors / KestonDarkColors
//
//   pnpm tokens           write them
//   pnpm tokens --check   fail if they're out of date (CI)
//
// It reads every --color-* in theme.css and works out each one's light and
// dark value the way the browser does: light-dark(), var(), oklch() and
// color-mix(in oklab, …), including see-through colours (#RRGGBBAA).

import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const css = readFileSync(join(root, 'src/styles/theme.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')

// ── Read the tokens ─────────────────────────────────────────────────────────
const raw = new Map()
for (const m of css.matchAll(/--color-([a-z0-9-]+)\s*:\s*([^;]+);/g)) raw.set(m[1], m[2].trim())

// ── Colour maths (CSS Color 4) ──────────────────────────────────────────────
// A colour is { L, a, b, alpha } in OKLab; converted to sRGB at the end.
const toLinear = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
const toGamma = (c) => (c <= 0.0031308 ? 12.92 * c : 1.055 * c ** (1 / 2.4) - 0.055)

function srgbToOklab([r, g, b], alpha = 1) {
  const [R, G, B] = [r, g, b].map(toLinear)
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  return {
    L: 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    a: 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    b: 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
    alpha
  }
}

function oklabToSrgb({ L, a, b }) {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s
  ].map((c) => Math.min(1, Math.max(0, toGamma(c))))
}

function hex({ L, a, b, alpha }) {
  const h = (n) => Math.round(n * 255).toString(16).padStart(2, '0').toUpperCase()
  const rgb = oklabToSrgb({ L, a, b }).map(h).join('')
  return alpha >= 0.9995 ? `#${rgb}` : `#${rgb}${h(alpha)}`
}

// color-mix(in oklab, A p%, B): premultiplied by alpha, as browsers do.
function mix(c1, p1, c2) {
  const p2 = 1 - p1
  const alpha = c1.alpha * p1 + c2.alpha * p2
  if (alpha === 0) return { L: 0, a: 0, b: 0, alpha: 0 }
  const ch = (k) => (c1[k] * c1.alpha * p1 + c2[k] * c2.alpha * p2) / alpha
  return { L: ch('L'), a: ch('a'), b: ch('b'), alpha }
}

// ── Parse a value for one mode ──────────────────────────────────────────────
function splitArgs(s) {
  const out = []
  let depth = 0
  let start = 0
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '(') depth++
    else if (s[i] === ')') depth--
    else if (s[i] === ',' && depth === 0) {
      out.push(s.slice(start, i).trim())
      start = i + 1
    }
  }
  out.push(s.slice(start).trim())
  return out
}

function inner(value, fn) {
  return value.slice(fn.length + 1, value.lastIndexOf(')'))
}

function resolve(value, mode, seen = []) {
  value = value.trim()
  if (value === 'transparent') return { L: 0, a: 0, b: 0, alpha: 0 }
  if (value.startsWith('light-dark(')) {
    const [light, dark] = splitArgs(inner(value, 'light-dark'))
    return resolve(mode === 'light' ? light : dark, mode, seen)
  }
  if (value.startsWith('var(')) {
    const name = inner(value, 'var').trim().replace(/^--color-/, '')
    if (seen.includes(name) || !raw.has(name)) throw new Error(`Can't resolve var(--color-${name})`)
    return resolve(raw.get(name), mode, [...seen, name])
  }
  if (value.startsWith('#')) {
    const h = value.slice(1)
    const full = h.length <= 4 ? [...h].map((c) => c + c).join('') : h
    const n = (i) => parseInt(full.slice(i, i + 2), 16) / 255
    return srgbToOklab([n(0), n(2), n(4)], full.length === 8 ? n(6) : 1)
  }
  if (value.startsWith('oklch(')) {
    const [main, alphaPart] = inner(value, 'oklch').split('/')
    const [l, c, h] = main.trim().split(/\s+/)
    const L = l.endsWith('%') ? parseFloat(l) / 100 : parseFloat(l)
    const C = parseFloat(c)
    const H = (parseFloat(h) * Math.PI) / 180
    const alpha = alphaPart === undefined ? 1 : alphaPart.trim().endsWith('%') ? parseFloat(alphaPart) / 100 : parseFloat(alphaPart)
    return { L, a: C * Math.cos(H), b: C * Math.sin(H), alpha }
  }
  if (value.startsWith('color-mix(')) {
    const [space, first, second] = splitArgs(inner(value, 'color-mix'))
    if (space !== 'in oklab') throw new Error(`Only color-mix(in oklab, …) is supported: ${value}`)
    const part = (s) => {
      const m = s.match(/^(.*?)\s+(\d+(?:\.\d+)?)%$/)
      return m ? { colour: m[1], p: parseFloat(m[2]) / 100 } : { colour: s, p: undefined }
    }
    const a = part(first)
    const b = part(second)
    const p1 = a.p ?? (b.p === undefined ? 0.5 : 1 - b.p)
    return mix(resolve(a.colour, mode, seen), p1, resolve(b.colour, mode, seen))
  }
  throw new Error(`Unsupported colour: ${value}`)
}

// ── Build ───────────────────────────────────────────────────────────────────
const colors = {}
for (const [name, value] of raw) {
  colors[name] = { light: hex(resolve(value, 'light')), dark: hex(resolve(value, 'dark')) }
}

const camel = (name) => name.replace(/-([a-z0-9])/g, (_, c) => c.toUpperCase())
const header = 'Generated from src/styles/theme.css by scripts/build-tokens.mjs. Do not edit: run `pnpm tokens`.'

const json = JSON.stringify({ $comment: header, colors }, null, 2) + '\n'

// SwiftUI: a colour that follows the system's light / dark appearance.
const swiftColor = (h) => {
  const n = (i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(4)
  const alpha = h.length === 9 ? n(7) : '1'
  return `UIColor(red: ${n(1)}, green: ${n(3)}, blue: ${n(5)}, alpha: ${alpha})`
}
const swift = `// ${header}

import SwiftUI
import UIKit

public extension Color {
    /// Keston's colours, the same as Keston UI on the web. Each follows the
    /// system's light / dark appearance, e.g. \`Color.keston.ink\`.
    static let keston = KestonColors()
}

public struct KestonColors {
${Object.entries(colors)
  .map(
    ([name, { light, dark }]) => `    /// --color-${name}: light ${light}, dark ${dark}
    public let ${camel(name)} = Color(UIColor { $0.userInterfaceStyle == .dark
        ? ${swiftColor(dark)}
        : ${swiftColor(light)} })`
  )
  .join('\n')}
}
`

// Compose: one object per mode; pick with isSystemInDarkTheme().
const kotlinColor = (h) => {
  const rgb = h.slice(1, 7)
  const alpha = h.length === 9 ? h.slice(7, 9) : 'FF'
  return `Color(0x${alpha}${rgb})`
}
const kotlinObject = (objectName, mode) => `object ${objectName} {
${Object.entries(colors)
  .map(([name, values]) => `    /** --color-${name} */\n    val ${camel(name)} = ${kotlinColor(values[mode])}`)
  .join('\n')}
}`
const kotlin = `// ${header}

package com.thekestongroup.ui

import androidx.compose.ui.graphics.Color

/** Keston's colours in light mode, the same as Keston UI on the web. */
${kotlinObject('KestonLightColors', 'light')}

/** Keston's colours in dark mode. Pick with isSystemInDarkTheme(). */
${kotlinObject('KestonDarkColors', 'dark')}
`

const outputs = {
  'tokens/tokens.json': json,
  'tokens/KestonColors.swift': swift,
  'tokens/KestonColors.kt': kotlin
}

if (process.argv.includes('--check')) {
  const stale = Object.entries(outputs).filter(([path, content]) => {
    try {
      return readFileSync(join(root, path), 'utf8') !== content
    } catch {
      return true
    }
  })
  if (stale.length) {
    console.error(`Out of date with theme.css: ${stale.map(([p]) => p).join(', ')}. Run pnpm tokens and commit them.`)
    process.exit(1)
  }
  console.log('Tokens are up to date.')
} else {
  for (const [path, content] of Object.entries(outputs)) writeFileSync(join(root, path), content)
  console.log(`Wrote ${Object.keys(outputs).join(', ')} (${Object.keys(colors).length} colours).`)
}
