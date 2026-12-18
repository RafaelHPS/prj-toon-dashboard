import { toRiotIdSlug } from '@toon/shared'
import { useParams, useSearchParams } from 'react-router'

import { Breadcrumbs } from '@/components/shared/Breadcrumbs'
import { ButtonLink } from '@/components/ui/ButtonLink'
import { QueryState } from '@/components/ui/QueryState'
import { MATCH_VIEWER_SEARCH_PARAM, ROUTES, getPlayerPath } from '@/constants/routes.constants'
import { useAugments } from '@/features/augments/hooks/useAugments'
import { MatchLegend } from '@/features/matches/components/MatchLegend'
import { MatchSummaryHeader } from '@/features/matches/components/MatchSummaryHeader'
import { TeamScoreboard } from '@/features/matches/components/TeamScoreboard'
import { useMatchDetail } from '@/features/matches/hooks/useMatches'
import { getAugmentsPerPlayer, summarizeTeams } from '@/features/matches/utils/team-summary.util'
import { usePlayers } from '@/features/players/hooks/usePlayers'
import NotFoundPage from '@/pages/NotFoundPage'

export default function MatchPage(): React.JSX.Element {
  const { riotMatchId } = useParams()
  const [searchParams] = useSearchParams()
  const viewerSlug = searchParams.get(MATCH_VIEWER_SEARCH_PARAM)
  const matchQuery = useMatchDetail(riotMatchId)
  const playersQuery = usePlayers()
  const augmentsById = useAugments()
  const match = matchQuery.data

  if (!matchQuery.isLoading && !matchQuery.error && match === null) return <NotFoundPage />

  const playersById = new Map((playersQuery.data ?? []).map((player) => [player.id, player]))
  const teams = match ? summarizeTeams(match) : []
  const showAugments = match ? getAugmentsPerPlayer(match) > 0 : false
  const maxDamage = Math.max(
    0,
    ...(match?.participants.map((participant) => participant.damageToChampions) ?? []),
  )
  // The profile the user came from (?jogador=), falling back to the first friend in the match.
  const friendsInMatch = (match?.participants ?? []).flatMap((participant) => {
    const player = participant.playerId ? playersById.get(participant.playerId) : undefined
    return player ? [player] : []
  })
  const firstFriend =
    friendsInMatch.find((player) => toRiotIdSlug(player) === viewerSlug) ?? friendsInMatch[0]

  return (
    <QueryState
      isLoading={matchQuery.isLoading}
      error={matchQuery.error}
      loadingMessage="Carregando partida…"
    >
      {match && (
        <>
          <Breadcrumbs
            items={[
              { label: 'Grupo', to: ROUTES.home },
              ...(firstFriend
                ? [
                    {
                      label: `${firstFriend.gameName}#${firstFriend.tagLine}`,
                      to: getPlayerPath(firstFriend),
                    },
                  ]
                : []),
              { label: `Partida ${match.riotMatchId}` },
            ]}
          />
          <MatchSummaryHeader match={match} teams={teams} />
          <MatchLegend showAugments={showAugments} />
          {teams.map((team) => (
            <TeamScoreboard
              key={team.teamId}
              team={team}
              maxDamage={maxDamage}
              playersById={playersById}
              augmentsById={augmentsById}
              showAugments={showAugments}
            />
          ))}
          <div className="cell">
            {firstFriend && (
              <ButtonLink to={getPlayerPath(firstFriend)}>← Voltar ao perfil</ButtonLink>
            )}
            <ButtonLink to={ROUTES.home}>Partidas do grupo</ButtonLink>
          </div>
        </>
      )}
    </QueryState>
  )
}
