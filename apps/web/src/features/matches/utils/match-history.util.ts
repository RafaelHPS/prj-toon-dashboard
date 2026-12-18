import type { FriendParticipation } from '@/features/matches/types'

export const HistoryFilter = {
  ALL: 'ALL',
  WINS: 'WINS',
  LOSSES: 'LOSSES',
  WITH_GROUP: 'WITH_GROUP',
  WITHOUT_GROUP: 'WITHOUT_GROUP',
} as const

export type HistoryFilter = (typeof HistoryFilter)[keyof typeof HistoryFilter]

export const HISTORY_FILTER_OPTIONS = [
  { value: HistoryFilter.ALL, label: 'Todas' },
  { value: HistoryFilter.WINS, label: 'Vitórias' },
  { value: HistoryFilter.LOSSES, label: 'Derrotas' },
  { value: HistoryFilter.WITH_GROUP, label: 'Com o grupo' },
  { value: HistoryFilter.WITHOUT_GROUP, label: 'Sem o grupo' },
] as const

const PREDICATES: Record<HistoryFilter, (row: FriendParticipation) => boolean> = {
  ALL: () => true,
  WINS: (row) => row.isWin,
  LOSSES: (row) => !row.isWin,
  WITH_GROUP: (row) => row.teammatePlayerIds.length > 0,
  WITHOUT_GROUP: (row) => row.teammatePlayerIds.length === 0,
}

export function filterHistory(
  rows: readonly FriendParticipation[],
  filter: HistoryFilter,
): FriendParticipation[] {
  return rows.filter(PREDICATES[filter])
}
