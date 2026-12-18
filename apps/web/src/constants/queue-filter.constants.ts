import { QueueId, isAramQueue } from '@toon/shared'

/** Queue selector shown next to the period on the stats pages (kept in the URL as `?fila=`). */
export const QueueFilter = {
  ALL: 'todas',
  ARAM: 'aram',
  SOLO: 'solo',
  FLEX: 'flex',
} as const

export type QueueFilter = (typeof QueueFilter)[keyof typeof QueueFilter]

export const DEFAULT_QUEUE_FILTER: QueueFilter = QueueFilter.ALL

export const QUEUE_FILTER_SEARCH_PARAM = 'fila'

export const QUEUE_FILTER_OPTIONS = [
  { value: QueueFilter.ALL, label: 'Todas' },
  { value: QueueFilter.ARAM, label: 'ARAM' },
  { value: QueueFilter.SOLO, label: 'Solo/Duo' },
  { value: QueueFilter.FLEX, label: 'Flex' },
] as const

/** Label used in page eyebrows and card subtitles. */
export const QUEUE_FILTER_LABELS: Record<QueueFilter, string> = {
  todas: 'Todas as filas',
  aram: 'ARAM',
  solo: 'Ranqueada Solo/Duo',
  flex: 'Ranqueada Flex',
}

export function isQueueFilter(value: string | null): value is QueueFilter {
  return QUEUE_FILTER_OPTIONS.some((option) => option.value === value)
}

/** Whether a match of `queueId` belongs to the selected filter (ARAM includes ARAM: Mayhem). */
export function matchesQueueFilter(queueId: number, filter: QueueFilter): boolean {
  switch (filter) {
    case QueueFilter.ALL:
      return true
    case QueueFilter.ARAM:
      return isAramQueue(queueId)
    case QueueFilter.SOLO:
      return queueId === QueueId.RANKED_SOLO
    case QueueFilter.FLEX:
      return queueId === QueueId.RANKED_FLEX
  }
}
