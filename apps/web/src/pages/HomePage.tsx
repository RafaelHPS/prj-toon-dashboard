import { useState } from 'react'

import { StatsFilters } from '@/components/shared/StatsFilters'
import { QueryState } from '@/components/ui/QueryState'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { PERIOD_LABELS } from '@/constants/period.constants'
import { QUEUE_FILTER_LABELS } from '@/constants/queue-filter.constants'
import { ROUTES, withStatsFilters } from '@/constants/routes.constants'
import { BestFormationsCard } from '@/features/formations/components/BestFormationsCard'
import { GroupMatchCard } from '@/features/matches/components/GroupMatchCard'
import { GroupSummary } from '@/features/players/components/GroupSummary'
import { HighlightsCard } from '@/features/players/components/HighlightsCard'
import { LeaderboardTable } from '@/features/players/components/LeaderboardTable'
import { useGroupDashboard } from '@/features/players/hooks/useGroupDashboard'
import {
  LEADERBOARD_SORT_OPTIONS,
  LeaderboardSort,
} from '@/features/players/utils/leaderboard.util'
import { usePeriod } from '@/hooks/usePeriod'
import { useQueueFilter } from '@/hooks/useQueueFilter'
import { cx } from '@/utils/class-names.util'

export default function HomePage(): React.JSX.Element {
  const [period, setPeriod] = usePeriod()
  const [queue, setQueue] = useQueueFilter()
  const queueLabel = QUEUE_FILTER_LABELS[queue]
  const [sortBy, setSortBy] = useState<LeaderboardSort>(LeaderboardSort.WINS)
  const dashboard = useGroupDashboard(period, queue, sortBy)

  return (
    <>
      <section aria-labelledby="h-group" className="page-hero">
        <div>
          <p className="label">{`Grupo · ${queueLabel}`}</p>
          <h1 id="h-group" className="page-title display">
            Toon Squad
          </h1>
          <p className="page-subtitle">
            {`${dashboard.players.length} invocadores · servidor BR · Ranqueadas e ARAM`}
          </p>
        </div>
        <StatsFilters
          period={period}
          onPeriodChange={setPeriod}
          queue={queue}
          onQueueChange={setQueue}
        />
      </section>

      <QueryState
        isLoading={dashboard.isLoading}
        error={dashboard.error}
        isEmpty={dashboard.players.length === 0}
        emptyMessage="Nenhum jogador cadastrado ainda. Adicione amigos com `npm run players:add`."
      >
        <GroupSummary
          summary={dashboard.summary}
          bestTrio={dashboard.bestFormations.find((entry) => entry.size === 3)?.formation}
          playersById={dashboard.playersById}
        />

        <section aria-labelledby="h-ranking" className="card clip">
          <div className="card-header">
            <div>
              <h2 id="h-ranking" className="section-title display">
                Ranking do grupo
              </h2>
              <p className="card-subtitle">
                {`${queueLabel} · mínimo de ${dashboard.minRankedGames} partidas · clique no nome para ver o perfil`}
              </p>
            </div>
            <SegmentedControl
              label="Ordenar ranking por"
              options={LEADERBOARD_SORT_OPTIONS}
              value={sortBy}
              onChange={setSortBy}
            />
          </div>
          <LeaderboardTable
            entries={dashboard.leaderboard}
            caption={`Ranking do grupo, ${PERIOD_LABELS[period]}, ordenado por ${
              LEADERBOARD_SORT_OPTIONS.find((option) => option.value === sortBy)?.label ?? ''
            }`}
          />
        </section>

        <div className="columns">
          <section aria-labelledby="h-recent" className={cx('column-main')}>
            <div className="cell" style={{ justifyContent: 'space-between' }}>
              <h2 id="h-recent" className="section-title display">
                Partidas recentes do grupo
              </h2>
              <span className="subtle caption">Com 2 ou mais amigos</span>
            </div>
            {dashboard.recentGroupGames.length === 0 ? (
              <p className="muted">Nenhuma partida em grupo neste período.</p>
            ) : (
              dashboard.recentGroupGames.map((game) => (
                <GroupMatchCard
                  key={`${game.matchId}-${game.teamId}`}
                  game={game}
                  playersById={dashboard.playersById}
                />
              ))
            )}
          </section>
          <div className="column-side">
            <BestFormationsCard
              best={dashboard.bestFormations}
              playersById={dashboard.playersById}
              formationsPath={withStatsFilters(ROUTES.formations, period, queue)}
            />
            <HighlightsCard highlights={dashboard.highlights} playersById={dashboard.playersById} />
          </div>
        </div>
      </QueryState>
    </>
  )
}
