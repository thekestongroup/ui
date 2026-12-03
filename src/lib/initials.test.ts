import { describe, expect, it } from 'vitest'
import { initials } from './initials'

describe('initials', () => {
  it.each([
    ['Ben Smith', 'BS'],
    ['Ben', 'B'],
    ['Mary Jane Watson', 'MW'],
    ['  ben   smith  ', 'BS'],
    ['', ''],
    ['Keston Admin (support)', 'KA'],
    ['Jo Bloggs [guest]', 'JB'],
    ["'Jo' Bloggs", 'JB'],
    ['Élodie Durand', 'ÉD'],
    ['(support)', ''],
  ])('%j → %j', (name, want) => {
    expect(initials(name)).toBe(want)
  })
})
