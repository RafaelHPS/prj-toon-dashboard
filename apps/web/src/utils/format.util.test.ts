import { describe, expect, it } from 'vitest'

import {
  formatDuration,
  formatInteger,
  formatKda,
  formatMatchWhen,
  formatPercent,
  formatPercentPrecise,
  formatRelativeTime,
} from '@/utils/format.util'

describe('format utils', () => {
  it('formats numbers the Brazilian way', () => {
    expect(formatPercent(0.5342)).toBe('53%')
    expect(formatPercentPrecise(0.5676)).toBe('56,8%')
    expect(formatKda(3.456)).toBe('3,46')
    expect(formatInteger(78_410)).toBe('78.410')
    expect(formatDuration(1_845)).toBe('30:45')
  })

  it('formats relative times', () => {
    const now = new Date('2026-11-29T12:00:00.000Z')
    expect(formatRelativeTime('2026-11-29T09:00:00.000Z', now)).toBe('há 3 horas')
  })

  describe('formatMatchWhen', () => {
    const now = new Date(2026, 10, 29, 20, 42)

    it('uses hours for today', () => {
      expect(formatMatchWhen(new Date(2026, 10, 29, 19, 42).toISOString(), now)).toBe(
        'há 1 h · 19:42',
      )
    })

    it('uses "ontem" for yesterday', () => {
      expect(formatMatchWhen(new Date(2026, 10, 28, 18, 33).toISOString(), now)).toBe(
        'ontem · 18:33',
      )
    })

    it('uses the date for older matches', () => {
      expect(formatMatchWhen(new Date(2026, 10, 27, 21, 5).toISOString(), now)).toBe(
        '27/11 · 21:05',
      )
    })
  })
})
