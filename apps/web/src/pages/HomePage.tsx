import { useState } from 'react'

import { QueueGroup } from '@toon/shared'

import { QueryState } from '@/components/ui/QueryState'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { QUEUE_FILTER_OPTIONS } from '@/constants/queue-filter.constants'
import { MatchCard } from '@/features/matches/components/MatchCard'
import { GroupSummary } from '@/features/players/components/GroupSummary'
import { HighlightsCard } from '@/features/players/components/HighlightsCard'
import { LeaderboardTable } from '@/features/players/components/LeaderboardTable'
import { useGroupDashboard } from '@/features/players/hooks/useGroupDashboard'
import { cx } from '@/utils/class-names.util'

import styles from './HomePage.module.css'

export default function HomePage(): React.JSX.Element {
  const [queueGroup, setQueueGroup] = useState<QueueGroup>(QueueGroup.ALL)
  const dashboard = useGroupDashboard(queueGroup)
  const rankQueue = queueGroup === QueueGroup.RANKED_FLEX ? 'RANKED_FLEX_SR' : 'RANKED_SOLO_5x5'

  return (
    <>
      <section aria-labelledby="h-group" className={styles.hero}>
        <div>
          <p className="label">Grupo</p>
          <h1 id="h-group" className={cx('page-title display', styles.title)}>
            Toon Squad
          </h1>
          <p className={cx('muted', styles.subtitle)}>
            {`${dashboard.playersById.size} invocadores · estatísticas de todas as partidas registradas`}
          </p>
        </div>
        <SegmentedControl
          label="Fila"
          options={QUEUE_FILTER_OPTIONS}
          value={queueGroup}
          onChange={setQueueGroup}
        />
      </section>

      <QueryState
        isLoading={dashboard.isLoading}
        error={dashboard.error}
        isEmpty={dashboard.playersById.size === 0}
        emptyMessage="Nenhum jogador cadastrado ainda. Adicione amigos com `npm run players:add`."
      >
        <GroupSummary
          groupStats={dashboard.groupStats}
          together={dashboard.together}
          leaderboard={dashboard.leaderboard}
        />

        <section aria-labelledby="h-ranking" className={cx('card', styles.rankingCard)}>
          <div className={styles.cardHeader}>
            <h2 id="h-ranking" className="section-title display">
              Ranking do grupo
            </h2>
            <p className={cx('muted', styles.small)}>
              {`Ordenado por elo ${rankQueue === 'RANKED_FLEX_SR' ? 'Flex' : 'Solo/Duo'} · clique no nome para ver o perfil`}
            </p>
          </div>
          <LeaderboardTable
            entries={dashboard.leaderboard}
            formByPlayerId={dashboard.formByPlayerId}
            rankQueue={rankQueue}
          />
        </section>

        <div className={styles.columns}>
          <section aria-labelledby="h-recent" className={styles.recent}>
            <h2 id="h-recent" className="section-title display">
              Partidas recentes do grupo
            </h2>
            {dashboard.recentMatches.length === 0 ? (
              <p className="muted">Nenhuma partida nesta fila ainda.</p>
            ) : (
              dashboard.recentMatches.map((match) => (
                <MatchCard key={match.id} match={match} playersById={dashboard.playersById} />
              ))
            )}
          </section>
          <HighlightsCard
            leaderboard={dashboard.leaderboard}
            playersById={dashboard.playersById}
            maxKills={dashboard.maxKills}
            bestDuo={dashboard.bestDuo}
          />
        </div>
      </QueryState>
    </>
  )
}
