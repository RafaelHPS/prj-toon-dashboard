import { useMemo } from 'react'

import { StatsFilters } from '@/components/shared/StatsFilters'
import { QueryState } from '@/components/ui/QueryState'
import { PERIOD_LABELS, getPeriodStart } from '@/constants/period.constants'
import { QUEUE_FILTER_LABELS } from '@/constants/queue-filter.constants'
import { GroupChampionsTable } from '@/features/champions/components/GroupChampionsTable'
import { DuoMatrix } from '@/features/formations/components/DuoMatrix'
import { FormationRanking } from '@/features/formations/components/FormationRanking'
import { buildFormations } from '@/features/formations/utils/formations.util'
import { useFriendParticipations } from '@/features/matches/hooks/useMatches'
import { toGroupGames } from '@/features/matches/utils/group-games.util'
import { usePlayers } from '@/features/players/hooks/usePlayers'
import { usePeriod } from '@/hooks/usePeriod'
import { useQueueFilter } from '@/hooks/useQueueFilter'

export default function FormationsPage(): React.JSX.Element {
  const [period, setPeriod] = usePeriod()
  const [queue, setQueue] = useQueueFilter()
  const players = usePlayers()
  const participations = useFriendParticipations(getPeriodStart(period), queue)

  const isLoading = players.isLoading || participations.isLoading
  const error = players.error ?? participations.error

  const derived = useMemo(() => {
    const groupGames = toGroupGames(participations.data ?? [])
    return {
      formations: buildFormations(groupGames),
      groupGameCount: new Set(groupGames.map((game) => game.matchId)).size,
      playersById: new Map((players.data ?? []).map((player) => [player.id, player])),
    }
  }, [participations.data, players.data])

  return (
    <>
      <section aria-labelledby="h-formations-page" className="page-hero">
        <div>
          <p className="label">{`Toon Squad · ${QUEUE_FILTER_LABELS[queue]} · ${PERIOD_LABELS[period]}`}</p>
          <h1 id="h-formations-page" className="page-title display">
            Formações e Campeões
          </h1>
          <p className="page-subtitle">
            Com quem o grupo mais vence, da dupla ao quinteto completo.
          </p>
        </div>
        <StatsFilters
          period={period}
          onPeriodChange={setPeriod}
          queue={queue}
          onQueueChange={setQueue}
        />
      </section>
      <QueryState isLoading={isLoading} error={error}>
        <FormationRanking formations={derived.formations} playersById={derived.playersById} />
        <DuoMatrix players={players.data ?? []} formations={derived.formations} />
        <GroupChampionsTable
          participations={participations.data ?? []}
          groupGameCount={derived.groupGameCount}
          playersById={derived.playersById}
        />
      </QueryState>
    </>
  )
}
