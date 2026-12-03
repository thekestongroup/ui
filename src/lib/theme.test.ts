import { describe, expect, it } from 'vitest'
import { sharedDomainFor } from './theme'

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
