export interface RateLimitWindow {
  limit: number
  intervalMs: number
}

export interface RateLimiterClock {
  now: () => number
  sleep: (ms: number) => Promise<void>
}

export const systemClock: RateLimiterClock = {
  now: () => Date.now(),
  sleep: (ms) =>
    new Promise((resolve) => {
      setTimeout(resolve, ms)
    }),
}

/**
 * Sliding-window rate limiter that respects several windows at once
 * (Riot enforces both a per-second and a per-two-minutes limit per key).
 * Calls are serialized, so concurrent callers queue in order.
 */
export class RateLimiter {
  private readonly requestLog: number[][]
  private queue: Promise<void> = Promise.resolve()

  constructor(
    private readonly windows: readonly RateLimitWindow[],
    private readonly clock: RateLimiterClock = systemClock,
  ) {
    this.requestLog = windows.map(() => [])
  }

  /** Resolves when a request may be sent without exceeding any window. */
  acquire(): Promise<void> {
    const next = this.queue.then(() => this.waitForSlot())
    this.queue = next
    return next
  }

  private async waitForSlot(): Promise<void> {
    for (;;) {
      const waitMs = this.getWaitTime(this.clock.now())
      if (waitMs <= 0) {
        this.record(this.clock.now())
        return
      }
      await this.clock.sleep(waitMs)
    }
  }

  private getWaitTime(now: number): number {
    let waitMs = 0
    this.windows.forEach((window, index) => {
      const timestamps = this.prune(index, now - window.intervalMs)
      const oldest = timestamps[0]
      if (timestamps.length < window.limit || oldest === undefined) return
      waitMs = Math.max(waitMs, oldest + window.intervalMs - now)
    })
    return waitMs
  }

  private prune(index: number, threshold: number): number[] {
    const timestamps = (this.requestLog[index] ?? []).filter((timestamp) => timestamp > threshold)
    this.requestLog[index] = timestamps
    return timestamps
  }

  private record(now: number): void {
    this.requestLog.forEach((timestamps) => timestamps.push(now))
  }
}
