import { PeriodControl } from '@/components/shared/PeriodControl'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { QUEUE_FILTER_OPTIONS } from '@/constants/queue-filter.constants'

import styles from './StatsFilters.module.css'

import type { StatsPeriod } from '@/constants/period.constants'
import type { QueueFilter } from '@/constants/queue-filter.constants'

interface StatsFiltersProps {
  period: StatsPeriod
  onPeriodChange: (period: StatsPeriod) => void
  queue: QueueFilter
  onQueueChange: (queue: QueueFilter) => void
}

/** Queue + period selectors shown at the top of the stats pages. */
export function StatsFilters({
  period,
  onPeriodChange,
  queue,
  onQueueChange,
}: StatsFiltersProps): React.JSX.Element {
  return (
    <div className={styles.filters}>
      <SegmentedControl
        label="Fila"
        options={QUEUE_FILTER_OPTIONS}
        value={queue}
        onChange={onQueueChange}
      />
      <PeriodControl value={period} onChange={onPeriodChange} />
    </div>
  )
}
