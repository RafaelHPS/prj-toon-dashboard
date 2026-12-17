import { useParams } from 'react-router'

import { Breadcrumbs } from '@/components/shared/Breadcrumbs'
import { QueryState } from '@/components/ui/QueryState'
import { ROUTES } from '@/constants/routes.constants'
import { PlayerChampionsTable } from '@/features/champions/components/PlayerChampionsTable'
import { MatchHistory } from '@/features/matches/components/MatchHistory'
import { PlayerHeader } from '@/features/players/components/PlayerHeader'
import { RankCards } from '@/features/players/components/RankCards'
import { RankHistoryChart } from '@/features/players/components/RankHistoryChart'
import { usePlayerProfile } from '@/features/players/hooks/usePlayerProfile'
import NotFoundPage from '@/pages/NotFoundPage'

import styles from './PlayerPage.module.css'

export default function PlayerPage(): React.JSX.Element {
  const { riotIdSlug } = useParams()
  const profile = usePlayerProfile(riotIdSlug)
  const { player } = profile

  if (!profile.isLoading && !profile.error && !player) return <NotFoundPage />

  return (
    <QueryState
      isLoading={profile.isLoading}
      error={profile.error}
      loadingMessage="Carregando perfil…"
    >
      {player && (
        <>
          <Breadcrumbs
            items={[
              { label: 'Grupo', to: ROUTES.home },
              { label: `${player.gameName}#${player.tagLine}` },
            ]}
          />
          <PlayerHeader
            player={player}
            tier={profile.ranks.find((rank) => rank.queueType === 'RANKED_SOLO_5x5')?.tier}
            lastPlayedAt={profile.lastPlayedAt}
            mainChampionName={profile.mainChampionName}
          />
          <div className={styles.columns}>
            <div className={styles.main}>
              <RankCards ranks={profile.ranks} />
              <RankHistoryChart history={profile.rankHistory} />
            </div>
            <PlayerChampionsTable rows={profile.championStats} />
          </div>
          <MatchHistory
            matches={profile.matches}
            player={player}
            playersById={profile.playersById}
          />
        </>
      )}
    </QueryState>
  )
}
