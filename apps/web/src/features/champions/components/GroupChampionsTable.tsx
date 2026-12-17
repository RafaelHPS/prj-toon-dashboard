import { useId, useState } from 'react'
import { Link } from 'react-router'

import { ChampionIcon } from '@/components/ui/ChampionIcon'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { WinRateBar } from '@/components/ui/WinRateBar'
import { ScrollArea } from '@/components/ui/ScrollArea'
import { getPlayerPath } from '@/constants/routes.constants'
import { sortChampions } from '@/features/champions/utils/champion-summary.util'
import { cx } from '@/utils/class-names.util'
import { formatKda, formatPercent } from '@/utils/format.util'

import styles from './GroupChampionsTable.module.css'

import type {
  ChampionSortKey,
  GroupChampionSummary,
} from '@/features/champions/utils/champion-summary.util'
import type { Player } from '@/features/players/types'

interface GroupChampionsTableProps {
  champions: readonly GroupChampionSummary[]
  playersById: ReadonlyMap<string, Player>
}

const SORT_OPTIONS = [
  { value: 'games', label: 'Jogos' },
  { value: 'winRate', label: 'Vitórias' },
  { value: 'kda', label: 'KDA' },
] as const satisfies readonly { value: ChampionSortKey; label: string }[]

const MAX_PLAYER_CHIPS = 3

export function GroupChampionsTable({
  champions,
  playersById,
}: GroupChampionsTableProps): React.JSX.Element {
  const [sortKey, setSortKey] = useState<ChampionSortKey>('games')
  const [search, setSearch] = useState('')
  const searchId = useId()
  const normalizedSearch = search.trim().toLowerCase()
  const visible = sortChampions(champions, sortKey).filter((champion) =>
    champion.championName.toLowerCase().includes(normalizedSearch),
  )
  const totalGames = champions.reduce((total, champion) => total + champion.stats.games, 0)

  return (
    <section aria-labelledby="h-champions" className={cx('card', styles.card)}>
      <div className={styles.header}>
        <div>
          <h2 id="h-champions" className="section-title display">
            Campeões do grupo
          </h2>
          <p
            className={cx('muted', styles.small)}
          >{`${champions.length} campeões · ${totalGames} jogos dos amigos`}</p>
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
            label="Ordenar por"
            options={SORT_OPTIONS}
            value={sortKey}
            onChange={setSortKey}
          />
        </div>
      </div>
      <p className="sr-only" aria-live="polite">{`${visible.length} campeões exibidos`}</p>
      <ScrollArea label={'Tabela de campeões do grupo'}>
        <table className="data-table" style={{ minWidth: 900 }}>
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
            </tr>
          </thead>
          <tbody>
            {visible.map((champion) => (
              <tr key={champion.championName}>
                <td>
                  <div className={styles.cell}>
                    <ChampionIcon championName={champion.championName} />
                    <span className={styles.strong}>{champion.championName}</span>
                  </div>
                </td>
                <td className={cx('num align-end', styles.strong)}>{champion.stats.games}</td>
                <td>
                  <div className={styles.cell}>
                    <WinRateBar winRate={champion.stats.winRate} width={96} />
                    <span className={cx('num', styles.strong)}>
                      {formatPercent(champion.stats.winRate)}
                    </span>
                  </div>
                </td>
                <td className="num align-end">{formatKda(champion.stats.kda)}</td>
                <td>
                  <div className={styles.chips}>
                    {champion.players.slice(0, MAX_PLAYER_CHIPS).map((share) => {
                      const player = playersById.get(share.playerId)
                      if (!player) return null
                      return (
                        <Link
                          key={share.playerId}
                          to={getPlayerPath(player)}
                          className={styles.chip}
                        >
                          {player.gameName} <span className="subtle num">{share.stats.games}</span>
                        </Link>
                      )
                    })}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>
    </section>
  )
}
