import { describe, expect, it } from 'vitest'

import { RateLimiter } from '@ingest/riot/rate-limiter'

import type { RateLimiterClock } from '@ingest/riot/rate-limiter'

/** Fake clock: sleeping advances time instantly so tests run in microseconds. */
function createFakeClock(): RateLimiterClock & { sleeps: number[] } {
  let currentTime = 0
  const sleeps: number[] = []
  return {
    sleeps,
    now: () => currentTime,
    sleep: (ms) => {
      sleeps.push(ms)
      currentTime += ms
      return Promise.resolve()
    },
  }
}

describe('RateLimiter', () => {
  it('does not wait while under the limit', async () => {
    const clock = createFakeClock()
    const limiter = new RateLimiter([{ limit: 3, intervalMs: 1_000 }], clock)

    await Promise.all([limiter.acquire(), limiter.acquire(), limiter.acquire()])

    expect(clock.sleeps).toEqual([])
  })

  it('waits until the oldest request leaves the window', async () => {
    const clock = createFakeClock()
    const limiter = new RateLimiter([{ limit: 2, intervalMs: 1_000 }], clock)

    await limiter.acquire()
    await limiter.acquire()
    await limiter.acquire()

    expect(clock.sleeps).toEqual([1_000])
  })

  it('respects the strictest of several windows', async () => {
    const clock = createFakeClock()
    const limiter = new RateLimiter(
      [
        { limit: 20, intervalMs: 1_000 },
        { limit: 3, intervalMs: 120_000 },
      ],
      clock,
    )

    for (let request = 0; request < 4; request += 1) await limiter.acquire()

    expect(clock.sleeps).toEqual([120_000])
  })
})
