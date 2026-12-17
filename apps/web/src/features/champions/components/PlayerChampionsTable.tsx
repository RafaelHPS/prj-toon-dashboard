import { ChampionIcon } from '@/components/ui/ChampionIcon'
import { ScrollArea } from '@/components/ui/ScrollArea'
import { cx } from '@/utils/class-names.util'
import { formatKda, formatPercent } from '@/utils/format.util'
import { summarizeBy } from '@/utils/stats.util'

import styles from './PlayerChampionsTable.module.css'

import type { ChampionStatsRow } from '@/features/champions/types'

interface PlayerChampionsTableProps {
  rows: readonly ChampionStatsRow[]
  limit?: number
}

/** A friend's most played champions across all queues. */
export function PlayerChampionsTable({
  rows,
  limit = 8,
}: PlayerChampionsTableProps): React.JSX.Element {
  const champions = [...summarizeBy(rows, (row) => row.championName)]
    .sort(([, first], [, second]) => second.games - first.games)
    .slice(0, limit)

  return (
    <section aria-labelledby="h-player-champions" className={cx('card', styles.card)}>
      <div className={styles.header}>
        <h2 id="h-player-champions" className="card-title">
          Campeões mais jogados
        </h2>
        <p className={cx('muted', styles.small)}>Todas as filas</p>
      </div>
      {champions.length === 0 ? (
        <p className={cx('muted', styles.empty)}>Nenhuma partida registrada ainda.</p>
      ) : (
        <ScrollArea label={'Tabela de campeões mais jogados'}>
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Campeão</th>
                <th scope="col" className="align-end">
                  Jogos
                </th>
                <th scope="col" className="align-end">
                  Vitórias
                </th>
                <th scope="col" className="align-end">
                  KDA
                </th>
              </tr>
            </thead>
            <tbody>
              {champions.map(([championName, stats]) => (
                <tr key={championName}>
                  <td>
                    <div className={styles.champion}>
                      <ChampionIcon championName={championName} />
                      <span className={styles.strong}>{championName}</span>
                    </div>
                  </td>
                  <td className="num align-end">{stats.games}</td>
                  <td
                    className={cx('num align-end', styles.strong)}
                    style={{
                      color:
                        stats.winRate >= 0.5 ? 'var(--color-win-text)' : 'var(--color-loss-text)',
                    }}
                  >
                    {formatPercent(stats.winRate)}
                  </td>
                  <td className="num align-end">{formatKda(stats.kda)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollArea>
      )}
    </section>
  )
}
