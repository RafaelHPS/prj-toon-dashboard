import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { PERIOD_OPTIONS } from '@/constants/period.constants'

import type { StatsPeriod } from '@/constants/period.constants'

interface PeriodControlProps {
  value: StatsPeriod
  onChange: (period: StatsPeriod) => void
}

/** 7 dias / 30 dias / Temporada selector shown at the top of the stats pages. */
export function PeriodControl({ value, onChange }: PeriodControlProps): React.JSX.Element {
  return (
    <SegmentedControl label="Período" options={PERIOD_OPTIONS} value={value} onChange={onChange} />
  )
}
