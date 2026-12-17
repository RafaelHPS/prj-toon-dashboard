import { useParams } from 'react-router'

import { Breadcrumbs } from '@/components/shared/Breadcrumbs'
import { QueryState } from '@/components/ui/QueryState'
import { ROUTES } from '@/constants/routes.constants'
import { MatchSummaryHeader } from '@/features/matches/components/MatchSummaryHeader'
import { TeamScoreboard } from '@/features/matches/components/TeamScoreboard'
import { useMatchDetail } from '@/features/matches/hooks/useMatches'
import { summarizeTeams } from '@/features/matches/utils/team-summary.util'
import { usePlayers } from '@/features/players/hooks/usePlayers'
import NotFoundPage from '@/pages/NotFoundPage'

export default function MatchPage(): React.JSX.Element {
  const { riotMatchId } = useParams()
  const matchQuery = useMatchDetail(riotMatchId)
  const playersQuery = usePlayers()
  const match = matchQuery.data

  if (!matchQuery.isLoading && !matchQuery.error && match === null) return <NotFoundPage />

  const playersById = new Map((playersQuery.data ?? []).map((player) => [player.id, player]))
  const teams = match ? summarizeTeams(match) : []
  const maxDamage = Math.max(
    0,
    ...(match?.participants.map((participant) => participant.damageToChampions) ?? []),
  )

  return (
    <QueryState
      isLoading={matchQuery.isLoading}
      error={matchQuery.error}
      loadingMessage="Carregando partida…"
    >
      {match && (
        <>
          <Breadcrumbs
            items={[{ label: 'Grupo', to: ROUTES.home }, { label: `Partida ${match.riotMatchId}` }]}
          />
          <MatchSummaryHeader match={match} teams={teams} />
          {teams.map((team) => (
            <TeamScoreboard
              key={team.teamId}
              team={team}
              durationSeconds={match.durationSeconds}
              maxDamage={maxDamage}
              playersById={playersById}
            />
          ))}
        </>
      )}
    </QueryState>
  )
}
