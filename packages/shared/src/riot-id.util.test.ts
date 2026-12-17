import { describe, expect, it } from 'vitest'

import { formatRiotId, fromRiotIdSlug, parseRiotId, toRiotIdSlug } from './riot-id.util'

describe('parseRiotId', () => {
  it('splits game name and tag line', () => {
    expect(parseRiotId('Toon Zed#BR1')).toEqual({ gameName: 'Toon Zed', tagLine: 'BR1' })
  })

  it('uses the last # so names containing # still parse', () => {
    expect(parseRiotId('A#B#C1D')).toEqual({ gameName: 'A#B', tagLine: 'C1D' })
  })

  it('rejects input without a tag line', () => {
    expect(() => parseRiotId('NoTag')).toThrow(/expected GameName#TAG/)
  })

  it('rejects tag lines with invalid characters', () => {
    expect(() => parseRiotId('Player#B-R')).toThrow(/Invalid Riot ID/)
  })
})

describe('riot id slug', () => {
  it('round-trips names with spaces and accents', () => {
    const riotId = { gameName: 'João Mid', tagLine: 'BR1' }
    expect(fromRiotIdSlug(toRiotIdSlug(riotId))).toEqual(riotId)
  })

  it('round-trips names containing hyphens', () => {
    const riotId = { gameName: 'top-laner', tagLine: 'TOON' }
    expect(fromRiotIdSlug(toRiotIdSlug(riotId))).toEqual(riotId)
  })

  it('returns null for slugs without a separator', () => {
    expect(fromRiotIdSlug('invalid')).toBeNull()
  })

  it('formats for display', () => {
    expect(formatRiotId({ gameName: 'Toon', tagLine: 'BR1' })).toBe('Toon#BR1')
  })
})
