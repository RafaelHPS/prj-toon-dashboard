import { useSearchParams } from 'react-router'

import {
  DEFAULT_QUEUE_FILTER,
  QUEUE_FILTER_SEARCH_PARAM,
  isQueueFilter,
} from '@/constants/queue-filter.constants'

import type { QueueFilter } from '@/constants/queue-filter.constants'

/** Selected queue, kept in the URL (`?fila=solo`) like the period. */
export function useQueueFilter(): [QueueFilter, (queue: QueueFilter) => void] {
  const [searchParams, setSearchParams] = useSearchParams()
  const value = searchParams.get(QUEUE_FILTER_SEARCH_PARAM)
  const queue = isQueueFilter(value) ? value : DEFAULT_QUEUE_FILTER

  const setQueue = (next: QueueFilter): void => {
    setSearchParams(
      (current) => {
        const params = new URLSearchParams(current)
        if (next === DEFAULT_QUEUE_FILTER) params.delete(QUEUE_FILTER_SEARCH_PARAM)
        else params.set(QUEUE_FILTER_SEARCH_PARAM, next)
        return params
      },
      { replace: true },
    )
  }
  return [queue, setQueue]
}
