import { useId, useState } from 'react'
import { Link } from 'react-router'

import { ChampionIcon } from '@/components/ui/ChampionIcon'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { ScrollArea } from '@/components/ui/ScrollArea'
import { WinRateBar } from '@/components/ui/WinRateBar'
import { getPlayerPath } from '@/constants/routes.constants'
import {
  CHAMPION_SORT_OPTIONS,
  ChampionSort,
  buildChampionStats,
} from '@/features/champions/utils/champion-stats.util'
import { getPlayerName } from '@/features/players/utils/player-names.util'
import { cx } from '@/utils/class-names.util'
import { formatDecimal, formatPercent } from '@/utils/format.util'

import styles from './GroupChampionsTable.module.css'

import type { FriendParticipation } from '@/features/matches/types'
import type { Player } from '@/features/players/types'

interface GroupChampionsTableProps {
  participations: readonly FriendParticipation[]
  groupGameCount: number
  playersById: ReadonlyMap<string, Player>
}

/** "Campeões do grupo": every champion the friends got, who played it and the best showing. */
export function GroupChampionsTable({
  participations,
  groupGameCount,
  playersById,
}: GroupChampionsTableProps): React.JSX.Element {
  const [sortBy, setSortBy] = useState<ChampionSort>(ChampionSort.GAMES)
  const [search, setSearch] = useState('')
  const searchId = useId()
  const normalizedSearch = search.trim().toLowerCase()
  const visible = buildChampionStats(participations, sortBy).filter((champion) =>
    champion.championName.toLowerCase().includes(normalizedSearch),
  )

  return (
    <section aria-labelledby="h-champions" className="card clip">
      <div className="card-header">
        <div>
          <h2 id="h-champions" className="section-title display">
            Campeões do grupo
          </h2>
          <p className="card-subtitle">{`ARAM Desordem · campeões sorteados nas ${groupGameCount} partidas do grupo`}</p>
        </div>
        <div className={styles.controls}>
          <div className={styles.field}>
            <label htmlFor={searchId} className="sr-only">
              Buscar campeão
            </label>
            <input
              id={searchId}
              type="search"
              placeholder="Buscar campeão"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value)
              }}
            />
          </div>
          <SegmentedControl
            label="Ordenar campeões por"
            options={CHAMPION_SORT_OPTIONS}
            value={sortBy}
            onChange={setSortBy}
          />
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{`${visible.length} campeões exibidos`}</p>
      <ScrollArea label="Tabela de campeões do grupo">
        <table className="data-table" style={{ minWidth: 980 }}>
          <thead>
            <tr>
              <th scope="col">Campeão</th>
              <th scope="col" className="align-end">
                Jogos
              </th>
              <th scope="col">Vitórias</th>
              <th scope="col" className="align-end">
                KDA
              </th>
              <th scope="col">Jogado por</th>
              <th scope="col">Melhor desempenho</th>
            </tr>
          </thead>
          <tbody>
            {visible.map((champion) => (
              <tr key={champion.championName}>
                <td>
                  <div className="cell">
                    <ChampionIcon championName={champion.championName} />
                    <span className="strong">{champion.championName}</span>
                  </div>
                </td>
                <td className="num align-end strong">{champion.stats.games}</td>
                <td>
                  <div className="cell">
                    <WinRateBar winRate={champion.stats.winRate} width={48} />
                    <span className="num strong">{formatPercent(champion.stats.winRate)}</span>
                  </div>
                </td>
                <td className="num align-end">{formatDecimal(champion.stats.kda)}</td>
                <td>
                  <div className={styles.chips}>
                    {champion.playedBy.map((share) => {
                      const player = playersById.get(share.playerId)
                      if (!player) return null
                      return (
                        <Link
                          key={share.playerId}
                          to={getPlayerPath(player)}
                          className={styles.chip}
                        >
                          {player.gameName} <span className="subtle num">{share.games}</span>
                        </Link>
                      )
                    })}
                  </div>
                </td>
                <td>
                  {champion.bestPerformance ? (
                    <span>
                      <span className="strong">
                        {getPlayerName(playersById, champion.bestPerformance.playerId)}
                      </span>
                      <span
                        className={cx('muted', styles.performance)}
                      >{` · ${champion.bestPerformance.description}`}</span>
                    </span>
                  ) : (
                    <span className="subtle">—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>
    </section>
  )
}
