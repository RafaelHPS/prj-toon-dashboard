import { useState } from 'react'

import { ARAM_MAYHEM_LABEL } from '@toon/shared'

import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { MatchHistoryRow } from '@/features/matches/components/MatchHistoryRow'
import {
  HISTORY_FILTER_OPTIONS,
  HistoryFilter,
  filterHistory,
} from '@/features/matches/utils/match-history.util'

import styles from './MatchHistory.module.css'

import type { Augment } from '@/features/augments/types'
import type { FriendParticipation } from '@/features/matches/types'
import type { Player } from '@/features/players/types'

const PAGE_SIZE = 10

interface MatchHistoryProps {
  participations: readonly FriendParticipation[]
  playersById: ReadonlyMap<string, Player>
  augmentsById: ReadonlyMap<number, Augment>
}

/** Player match history with result/group filters and a "show more" button. */
export function MatchHistory({
  participations,
  playersById,
  augmentsById,
}: MatchHistoryProps): React.JSX.Element {
  const [filter, setFilter] = useState<HistoryFilter>(HistoryFilter.ALL)
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE)
  const filtered = filterHistory(participations, filter)
  const visible = filtered.slice(0, visibleCount)

  return (
    <section aria-labelledby="h-history" className="card clip">
      <div className="card-header">
        <div>
          <h2 id="h-history" className="section-title display">
            Histórico de partidas
          </h2>
          <p className="card-subtitle" aria-live="polite">
            {`Mostrando ${visible.length} de ${filtered.length} partidas de ${ARAM_MAYHEM_LABEL}`}
          </p>
        </div>
        <SegmentedControl
          label="Filtrar histórico"
          options={HISTORY_FILTER_OPTIONS}
          value={filter}
          onChange={(next) => {
            setFilter(next)
            setVisibleCount(PAGE_SIZE)
          }}
        />
      </div>
      {visible.length === 0 ? (
        <p className="card-body muted">Nenhuma partida com este filtro.</p>
      ) : (
        <ul className={styles.list}>
          {visible.map((participation) => (
            <MatchHistoryRow
              key={participation.matchId}
              participation={participation}
              playersById={playersById}
              augmentsById={augmentsById}
            />
          ))}
        </ul>
      )}
      {visible.length < filtered.length && (
        <div className={styles.more}>
          <button
            type="button"
            className={styles.moreButton}
            onClick={() => {
              setVisibleCount((count) => count + PAGE_SIZE)
            }}
          >
            Mostrar mais partidas
          </button>
        </div>
      )}
    </section>
  )
}
