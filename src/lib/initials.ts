/**
 * "Ben Smith" → "BS", "Ben" → "B", "Mary Jane Watson" → "MW". Empty for an
 * empty name. Anything in brackets is a note, not part of the name, so it's
 * left out ("Keston Admin (support)" → "KA"), and so is anything that isn't a
 * letter at the start of a word ("'Jo' Bloggs" → "JB").
 */
export function initials(name: string): string {
  const words = name
    .replace(/\([^)]*\)|\[[^\]]*\]/g, ' ')
    .split(/\s+/)
    .map((word) => word.replace(/^[^\p{L}\p{N}]+/u, ''))
    .filter(Boolean)
  if (!words.length) return ''
  const first = words[0]!
  const last = words.length > 1 ? words[words.length - 1]! : ''
  return ([...first][0]! + ([...last][0] ?? '')).toUpperCase()
}
