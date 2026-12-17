import { useState } from 'react'

import { QueueGroup, getQueueLabel, isQueueInGroup } from '@toon/shared'

import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { QUEUE_FILTER_OPTIONS } from '@/constants/queue-filter.constants'
import { MatchHistoryRow } from '@/features/matches/components/MatchHistoryRow'
import { cx } from '@/utils/class-names.util'

import styles from './MatchHistory.module.css'

import type { Match } from '@/features/matches/types'
import type { Player } from '@/features/players/types'

interface MatchHistoryProps {
  matches: readonly Match[]
  player: Player
  playersById: ReadonlyMap<string, Player>
}

/** A friend's recent matches with a queue filter. */
export function MatchHistory({
  matches,
  player,
  playersById,
}: MatchHistoryProps): React.JSX.Element {
  const [queueGroup, setQueueGroup] = useState<QueueGroup>(QueueGroup.ALL)
  const visibleMatches = matches.filter((match) => isQueueInGroup(match.queueId, queueGroup))
  const filterLabel =
    QUEUE_FILTER_OPTIONS.find((option) => option.value === queueGroup)?.label ?? ''

  return (
    <section aria-labelledby="h-history" className={cx('card', styles.card)}>
      <div className={styles.header}>
        <div>
          <h2 id="h-history" className="card-title">
            Histórico de partidas
          </h2>
          <p className={cx('muted num', styles.small)} aria-live="polite">
            {`${visibleMatches.length} partidas · ${filterLabel}`}
          </p>
        </div>
        <SegmentedControl
          label="Filtrar por fila"
          options={QUEUE_FILTER_OPTIONS}
          value={queueGroup}
          onChange={setQueueGroup}
        />
      </div>
      {visibleMatches.length === 0 ? (
        <p className={cx('muted', styles.empty)}>Nenhuma partida nesta fila.</p>
      ) : (
        <ul className={styles.list}>
          {visibleMatches.map((match) => (
            <MatchHistoryRow
              key={match.id}
              match={match}
              queueLabel={getQueueLabel(match.queueId)}
              player={player}
              playersById={playersById}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
