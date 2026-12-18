import { describe, expect, it } from 'vitest'

import { QueueId, TRACKED_QUEUE_IDS, getQueueLabel, isAramQueue } from './queue.constants'

describe('queue constants', () => {
  it('tracks ranked solo, ranked flex and ARAM, but not the private ARAM: Mayhem', () => {
    expect(TRACKED_QUEUE_IDS).toEqual([420, 440, 450])
    expect(TRACKED_QUEUE_IDS).not.toContain(QueueId.ARAM_MAYHEM)
  })

  it('labels known queues and falls back for the rest', () => {
    expect(getQueueLabel(420)).toBe('Ranqueada Solo/Duo')
    expect(getQueueLabel(440)).toBe('Ranqueada Flex')
    expect(getQueueLabel(450)).toBe('ARAM')
    expect(getQueueLabel(2400)).toBe('ARAM Desordem')
    expect(getQueueLabel(900)).toBe('Outro modo')
  })

  it('knows which queues are played on the Howling Abyss', () => {
    expect(isAramQueue(450)).toBe(true)
    expect(isAramQueue(2400)).toBe(true)
    expect(isAramQueue(420)).toBe(false)
  })
})
