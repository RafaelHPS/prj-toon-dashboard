import { ARAM_MAYHEM_LABEL } from '@toon/shared'

import { ChampionIcon } from '@/components/ui/ChampionIcon'
import { ScrollArea } from '@/components/ui/ScrollArea'
import { formatDecimal, formatPercent } from '@/utils/format.util'

import type { ChampionStats } from '@/features/champions/utils/champion-stats.util'

interface PlayerChampionsTableProps {
  champions: readonly ChampionStats[]
  limit?: number
}

/** A friend's most played champions in the period. */
export function PlayerChampionsTable({
  champions,
  limit = 5,
}: PlayerChampionsTableProps): React.JSX.Element {
  const rows = champions.slice(0, limit)
  return (
    <section aria-labelledby="h-player-champions" className="card clip">
      <div className="card-header">
        <div>
          <h2 id="h-player-champions" className="card-title display">
            Campeões mais jogados
          </h2>
          <p className="card-subtitle">{`No ${ARAM_MAYHEM_LABEL} o campeão é sorteado`}</p>
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="card-body muted">Nenhuma partida neste período.</p>
      ) : (
        <ScrollArea label="Campeões mais jogados">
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
              {rows.map(({ championName, stats }) => (
                <tr key={championName}>
                  <th scope="row" style={{ fontWeight: 400 }}>
                    <span className="cell strong">
                      <ChampionIcon championName={championName} />
                      {championName}
                    </span>
                  </th>
                  <td className="num align-end">{stats.games}</td>
                  <td className="num align-end strong win-text">{formatPercent(stats.winRate)}</td>
                  <td className="num align-end">{formatDecimal(stats.kda)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollArea>
      )}
    </section>
  )
}
