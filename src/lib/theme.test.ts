import { beforeEach, describe, expect, it, vi } from 'vitest'
import { colorThemes, initTheme, isColorTheme, sharedDomainFor, useTheme } from './theme'

const storage = new Map<string, string>()
const dataset: Record<string, string | undefined> = {}

vi.stubGlobal('localStorage', {
  getItem: (k: string) => storage.get(k) ?? null,
  setItem: (k: string, v: string) => void storage.set(k, v)
})
vi.stubGlobal('document', {
  documentElement: { dataset },
  cookie: '',
  addEventListener: () => {}
})
vi.stubGlobal('window', {
  addEventListener: () => {}
})

describe('sharedDomainFor', () => {
  it('finds the Keston domain for the apex and its apps', () => {
    expect(sharedDomainFor('keston.co')).toBe('keston.co')
    expect(sharedDomainFor('admin.keston.co')).toBe('keston.co')
    expect(sharedDomainFor('ID.Keston.co.')).toBe('keston.co')
  })

  it("doesn't share with other hosts", () => {
    expect(sharedDomainFor('localhost')).toBeUndefined()
    expect(sharedDomainFor('notkeston.co')).toBeUndefined()
    expect(sharedDomainFor('keston.co.evil.com')).toBeUndefined()
  })
})

describe('colorThemes', () => {
  beforeEach(() => {
    storage.clear()
    delete dataset.theme
    delete dataset.colorTheme
  })

  it('recognises valid colour themes only', () => {
    for (const id of colorThemes) expect(isColorTheme(id)).toBe(true)
    expect(isColorTheme('unknown')).toBe(false)
    expect(isColorTheme(null)).toBe(false)
  })

  it('applies and clears data-color-theme while saving in localStorage', () => {
    initTheme('system', 'default')
    const { colorTheme, setColorTheme } = useTheme()
    expect(colorTheme.value).toBe('default')
    expect(dataset.colorTheme).toBeUndefined()

    setColorTheme('midnight')
    expect(colorTheme.value).toBe('midnight')
    expect(dataset.colorTheme).toBe('midnight')
    expect(storage.get('keston-color-theme')).toBe('midnight')

    setColorTheme('pink')
    expect(colorTheme.value).toBe('pink')
    expect(dataset.colorTheme).toBe('pink')
    expect(storage.get('keston-color-theme')).toBe('pink')

    setColorTheme('purple')
    expect(colorTheme.value).toBe('purple')
    expect(dataset.colorTheme).toBe('purple')
    expect(storage.get('keston-color-theme')).toBe('purple')

    setColorTheme('default')
    expect(colorTheme.value).toBe('default')
    expect(dataset.colorTheme).toBeUndefined()
    expect(storage.get('keston-color-theme')).toBe('default')
  })

  it('ignores invalid saved colour themes on initTheme', () => {
    storage.set('keston-color-theme', 'invalid-theme')
    initTheme('light', 'ocean')
    const { colorTheme, theme } = useTheme()
    expect(theme.value).toBe('light')
    expect(colorTheme.value).toBe('ocean')
    expect(dataset.colorTheme).toBe('ocean')
  })
})
