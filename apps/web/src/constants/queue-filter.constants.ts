import { QUEUE_GROUP_LABELS, QueueGroup } from '@toon/shared'

import type { SegmentedOption } from '@/components/ui/SegmentedControl'

const FILTER_ORDER = [
  QueueGroup.ALL,
  QueueGroup.RANKED_SOLO,
  QueueGroup.RANKED_FLEX,
  QueueGroup.NORMAL,
  QueueGroup.ARAM,
] as const

export const QUEUE_FILTER_OPTIONS: readonly SegmentedOption<QueueGroup>[] = FILTER_ORDER.map(
  (group) => ({
    value: group,
    label: group === QueueGroup.ALL ? 'Todas' : QUEUE_GROUP_LABELS[group],
  }),
)
