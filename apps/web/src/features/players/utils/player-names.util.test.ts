import { describe, expect, it } from 'vitest'

import { joinNames } from '@/features/players/utils/player-names.util'

describe('joinNames', () => {
  it.each([
    [[], ''],
    [['Kaizen'], 'Kaizen'],
    [['Kaizen', 'Lumi'], 'Kaizen e Lumi'],
    [['Kaizen', 'Marésia', 'Lumi'], 'Kaizen, Marésia e Lumi'],
  ])('%j → %s', (names, expected) => {
    expect(joinNames(names)).toBe(expected)
  })
})
