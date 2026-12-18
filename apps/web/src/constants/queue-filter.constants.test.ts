import { describe, expect, it } from 'vitest'

import { QueueFilter, isQueueFilter, matchesQueueFilter } from '@/constants/queue-filter.constants'

describe('queue filter', () => {
  it('accepts only the known URL values', () => {
    expect(isQueueFilter('solo')).toBe(true)
    expect(isQueueFilter('desordem')).toBe(false)
    expect(isQueueFilter(null)).toBe(false)
  })

  it('keeps every queue for "todas" and groups both ARAM queues', () => {
    expect([420, 440, 450, 2400].every((id) => matchesQueueFilter(id, QueueFilter.ALL))).toBe(true)
    expect([450, 2400].every((id) => matchesQueueFilter(id, QueueFilter.ARAM))).toBe(true)
    expect(matchesQueueFilter(420, QueueFilter.ARAM)).toBe(false)
  })

  it('separates ranked solo from ranked flex', () => {
    expect(matchesQueueFilter(420, QueueFilter.SOLO)).toBe(true)
    expect(matchesQueueFilter(440, QueueFilter.SOLO)).toBe(false)
    expect(matchesQueueFilter(440, QueueFilter.FLEX)).toBe(true)
  })
})
