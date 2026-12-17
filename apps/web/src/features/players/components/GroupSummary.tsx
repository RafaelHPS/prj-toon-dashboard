import { StatTile } from '@/components/ui/StatTile'
import { WinRateBar } from '@/components/ui/WinRateBar'
import { getFormationName } from '@/features/players/utils/player-names.util'
import { formatPercent, formatPercentPrecise, formatShortDate } from '@/utils/format.util'

import type { Formation } from '@/features/formations/types'
import type { Player } from '@/features/players/types'
import type { GroupSummary as GroupSummaryData } from '@/features/players/utils/group-summary.util'

interface GroupSummaryProps {
  summary: GroupSummaryData
  bestTrio: Formation | undefined
  playersById: ReadonlyMap<string, Player>
}

/** The four headline numbers of the home page. */
export function GroupSummary({
  summary,
  bestTrio,
  playersById,
}: GroupSummaryProps): React.JSX.Element {
  const streak = summary.longestGroupStreak
  return (
    <section aria-label="Resumo do grupo" className="tile-grid">
      <StatTile
        label="Taxa de vitória do grupo"
        value={formatPercentPrecise(summary.winRate)}
        valueColor="var(--color-gold)"
        hint={
          <>
            <WinRateBar winRate={summary.winRate} width="100%" split />
            <span>{`${summary.wins} vitórias · ${summary.losses} derrotas · ${summary.games} partidas`}</span>
          </>
        }
      />
      <StatTile
        label="Jogando em grupo"
        value={summary.groupPlayGames}
        hint={
          <>
            {'partidas com 3+ amigos · '}
            <span className="win-text strong">{`${formatPercentPrecise(summary.groupPlayWinRate)} de vitórias`}</span>
          </>
        }
      />
      <StatTile
        label="Melhor trio"
        value={bestTrio ? formatPercent(bestTrio.winRate) : '—'}
        hint={
          bestTrio
            ? `${getFormationName(playersById, bestTrio.playerIds)} · ${bestTrio.games} jogos`
            : 'Nenhum trio com jogos suficientes'
        }
      />
      <StatTile
        label="Maior sequência do grupo"
        value={
          streak ? (
            <>
              {streak.wins} <span className="card-title muted">vitórias</span>
            </>
          ) : (
            '—'
          )
        }
        hint={
          streak
            ? `${formatShortDate(streak.startAt)} a ${formatShortDate(streak.endAt)} · com 3 ou mais amigos`
            : 'Sem vitórias com 3 ou mais amigos'
        }
      />
    </section>
  )
}
