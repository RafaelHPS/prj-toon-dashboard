import { describe, expect, it } from 'vitest'

import { getMatchPath, getPlayerPath, withStatsFilters } from '@/constants/routes.constants'

describe('routes', () => {
  it('builds a player path from the Riot ID', () => {
    expect(getPlayerPath({ gameName: 'Lumi', tagLine: 'BR1' })).toBe('/players/Lumi-BR1')
  })

  it('builds a match path, optionally carrying the profile the user came from', () => {
    expect(getMatchPath('BR1_123')).toBe('/matches/BR1_123')
    expect(getMatchPath('BR1_123', { gameName: 'Lumi', tagLine: 'BR1' })).toBe(
      '/matches/BR1_123?jogador=Lumi-BR1',
    )
  })

  it('only adds the period when it differs from the default', () => {
    expect(withStatsFilters('/formations', '30d')).toBe('/formations')
    expect(withStatsFilters('/formations', '7d')).toBe('/formations?periodo=7d')
    expect(withStatsFilters('/formations', '30d', 'solo')).toBe('/formations?fila=solo')
    expect(withStatsFilters('/formations', 'temporada', 'aram')).toBe(
      '/formations?periodo=temporada&fila=aram',
    )
  })
})
