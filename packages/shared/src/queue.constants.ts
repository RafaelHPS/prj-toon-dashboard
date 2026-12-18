/**
 * Queues the dashboard tracks.
 * Source: https://static.developer.riotgames.com/docs/lol/queues.json
 * (420 "5v5 Ranked Solo games", 440 "5v5 Ranked Flex games", 450 "5v5 ARAM games",
 * 2400 "ARAM: Mayhem").
 */
export const QueueId = {
  RANKED_SOLO: 420,
  RANKED_FLEX: 440,
  ARAM: 450,
  ARAM_MAYHEM: 2400,
} as const
export type QueueId = (typeof QueueId)[keyof typeof QueueId]

/**
 * Queues the worker collects. ARAM: Mayhem is left out on purpose: Riot keeps those matches
 * private (match-v5 omits them from the id list and answers 403 by id), see
 * https://github.com/RiotGames/developer-relations/issues/1109 and #1204.
 */
export const TRACKED_QUEUE_IDS: readonly QueueId[] = [
  QueueId.RANKED_SOLO,
  QueueId.RANKED_FLEX,
  QueueId.ARAM,
]

const QUEUE_LABELS: Record<QueueId, string> = {
  [QueueId.RANKED_SOLO]: 'Ranqueada Solo/Duo',
  [QueueId.RANKED_FLEX]: 'Ranqueada Flex',
  [QueueId.ARAM]: 'ARAM',
  [QueueId.ARAM_MAYHEM]: 'ARAM Desordem',
}

/** Label for a queue the dashboard does not track. */
export const OTHER_QUEUE_LABEL = 'Outro modo'

export function isKnownQueue(queueId: number): queueId is QueueId {
  return Object.hasOwn(QUEUE_LABELS, queueId)
}

/** Human label shown for a match queue. */
export function getQueueLabel(queueId: number): string {
  return isKnownQueue(queueId) ? QUEUE_LABELS[queueId] : OTHER_QUEUE_LABEL
}

/** ARAM queues are played on the Howling Abyss; the others tracked here on Summoner's Rift. */
export function isAramQueue(queueId: number): boolean {
  return queueId === QueueId.ARAM || queueId === QueueId.ARAM_MAYHEM
}
