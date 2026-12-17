/**
 * Riot queue ids we label in the UI. Source: https://static.developer.riotgames.com/docs/lol/queues.json
 * Unknown queues are still stored and shown under QueueGroup.OTHER.
 */
export const QUEUE_LABELS = {
  400: 'Normal Draft',
  420: 'Ranqueada Solo/Duo',
  430: 'Normal Blind',
  440: 'Ranqueada Flex',
  450: 'ARAM',
  480: 'Swiftplay',
  490: 'Quickplay',
  700: 'Clash',
  900: 'URF',
  1700: 'Arena',
  1900: 'URF',
} as const satisfies Record<number, string>

export const QueueGroup = {
  ALL: 'ALL',
  RANKED_SOLO: 'RANKED_SOLO',
  RANKED_FLEX: 'RANKED_FLEX',
  NORMAL: 'NORMAL',
  ARAM: 'ARAM',
  OTHER: 'OTHER',
} as const

export type QueueGroup = (typeof QueueGroup)[keyof typeof QueueGroup]

const QUEUE_GROUP_BY_ID: ReadonlyMap<number, QueueGroup> = new Map([
  [420, QueueGroup.RANKED_SOLO],
  [440, QueueGroup.RANKED_FLEX],
  [400, QueueGroup.NORMAL],
  [430, QueueGroup.NORMAL],
  [480, QueueGroup.NORMAL],
  [490, QueueGroup.NORMAL],
  [450, QueueGroup.ARAM],
])

export const QUEUE_GROUP_LABELS: Record<QueueGroup, string> = {
  ALL: 'Todas as filas',
  RANKED_SOLO: 'Solo/Duo',
  RANKED_FLEX: 'Flex',
  NORMAL: 'Normal',
  ARAM: 'ARAM',
  OTHER: 'Outras',
}

/** Maps a Riot queue id to the filter group shown in the UI. */
export function getQueueGroup(queueId: number): QueueGroup {
  return QUEUE_GROUP_BY_ID.get(queueId) ?? QueueGroup.OTHER
}

/** Human label for a queue id, falling back to a generic label. */
export function getQueueLabel(queueId: number): string {
  const labels: Record<number, string | undefined> = QUEUE_LABELS
  return labels[queueId] ?? `Fila ${queueId}`
}

/** True when the queue id belongs to the given filter group (ALL matches everything). */
export function isQueueInGroup(queueId: number, group: QueueGroup): boolean {
  return group === QueueGroup.ALL || getQueueGroup(queueId) === group
}
