import { describe, expect, it } from 'vitest'

import { formatDuration, formatKda, formatPercent, formatRelativeTime } from '@/utils/format.util'

describe('format utils', () => {
  it('formats percentages in pt-BR', () => {
    expect(formatPercent(0.5342)).toBe('53%')
  })

  it('formats KDA with two decimals and comma', () => {
    expect(formatKda(3.456)).toBe('3,46')
  })

  it('formats game duration as mm:ss', () => {
    expect(formatDuration(1_845)).toBe('30:45')
    expect(formatDuration(65)).toBe('1:05')
  })

  it('formats relative time', () => {
    const now = new Date('2026-11-29T12:00:00.000Z')
    expect(formatRelativeTime('2026-11-29T09:00:00.000Z', now)).toBe('há 3 horas')
    expect(formatRelativeTime('2026-11-29T11:59:30.000Z', now)).toBe('agora mesmo')
  })
})
