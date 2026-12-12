import { describe, expect, it } from 'vitest'
import { shouldPreventPointerDefault } from './focus'

describe('shouldPreventPointerDefault', () => {
  it('prevents default only for mouse pointers so touch taps open virtual keyboards', () => {
    expect(shouldPreventPointerDefault('mouse')).toBe(true)
    expect(shouldPreventPointerDefault('touch')).toBe(false)
    expect(shouldPreventPointerDefault('pen')).toBe(false)
    expect(shouldPreventPointerDefault('')).toBe(false)
  })
})
