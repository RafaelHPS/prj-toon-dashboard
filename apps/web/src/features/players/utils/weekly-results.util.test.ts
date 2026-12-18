import { describe, expect, it } from 'vitest'

import { getWeekStart, getWeeklyResults } from '@/features/players/utils/weekly-results.util'
import { buildParticipation } from '@/test/factories'

describe('getWeekStart', () => {
  it('returns the Monday of the week', () => {
    // Wednesday 2026-11-25 → Monday 2026-11-23
    expect(getWeekStart(new Date(2026, 10, 25, 15)).getDate()).toBe(23)
    // Sunday belongs to the week that started on the previous Monday
    expect(getWeekStart(new Date(2026, 10, 29, 15)).getDate()).toBe(23)
  })
})

describe('getWeeklyResults', () => {
  it('buckets results into the last N weeks, oldest first', () => {
    const now = new Date(2026, 10, 29, 12)
    const results = getWeeklyResults(
      [
        buildParticipation({ gameStartAt: new Date(2026, 10, 24, 20).toISOString(), isWin: true }),
        buildParticipation({ gameStartAt: new Date(2026, 10, 18, 20).toISOString(), isWin: false }),
        buildParticipation({ gameStartAt: new Date(2026, 6, 1, 20).toISOString(), isWin: true }),
      ],
      now,
      2,
    )
    expect(results.map(({ wins, losses }) => [wins, losses])).toEqual([
      [0, 1],
      [1, 0],
    ])
  })
})
