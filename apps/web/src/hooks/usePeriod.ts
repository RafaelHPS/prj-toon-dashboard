import { useSearchParams } from 'react-router'

import { DEFAULT_PERIOD, PERIOD_SEARCH_PARAM, isStatsPeriod } from '@/constants/period.constants'

import type { StatsPeriod } from '@/constants/period.constants'

/** Selected period, kept in the URL (`?periodo=7d`) so links and the back button keep it. */
export function usePeriod(): [StatsPeriod, (period: StatsPeriod) => void] {
  const [searchParams, setSearchParams] = useSearchParams()
  const value = searchParams.get(PERIOD_SEARCH_PARAM)
  const period = isStatsPeriod(value) ? value : DEFAULT_PERIOD

  const setPeriod = (next: StatsPeriod): void => {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current)
        if (next === DEFAULT_PERIOD) params.delete(PERIOD_SEARCH_PARAM)
        else params.set(PERIOD_SEARCH_PARAM, next)
        return params
      },
      { replace: true },
    )
  }
  return [period, setPeriod]
}
