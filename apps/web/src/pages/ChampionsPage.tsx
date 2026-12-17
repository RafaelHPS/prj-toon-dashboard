import { useMemo, useState } from 'react'

import { QueueGroup } from '@toon/shared'

import { QueryState } from '@/components/ui/QueryState'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { QUEUE_FILTER_OPTIONS } from '@/constants/queue-filter.constants'
import { GroupChampionsTable } from '@/features/champions/components/GroupChampionsTable'
import { useChampionStats } from '@/features/champions/hooks/useChampionStats'
import { summarizeGroupChampions } from '@/features/champions/utils/champion-summary.util'
import { DuoMatrix } from '@/features/duos/components/DuoMatrix'
import { DuoRankings } from '@/features/duos/components/DuoRankings'
import { useDuoStats } from '@/features/duos/hooks/useDuoStats'
import { summarizeDuos } from '@/features/duos/utils/duo-summary.util'
import { usePlayers } from '@/features/players/hooks/usePlayers'
import { cx } from '@/utils/class-names.util'

import styles from './ChampionsPage.module.css'

const MIN_DUO_GAMES = 5

export default function ChampionsPage(): React.JSX.Element {
  const [queueGroup, setQueueGroup] = useState<QueueGroup>(QueueGroup.ALL)
  const players = usePlayers()
  const championStats = useChampionStats()
  const duoStats = useDuoStats()

  const queries = [players, championStats, duoStats]
  const isLoading = queries.some((query) => query.isLoading)
  const error = queries.find((query) => query.error)?.error ?? null

  const { champions, duos, playersById } = useMemo(
    () => ({
      champions: summarizeGroupChampions(championStats.data ?? [], queueGroup),
      duos: summarizeDuos(duoStats.data ?? [], queueGroup),
      playersById: new Map((players.data ?? []).map((player) => [player.id, player])),
    }),
    [championStats.data, duoStats.data, players.data, queueGroup],
  )

  return (
    <>
      <section aria-labelledby="h-page" className={styles.hero}>
        <div>
          <p className="label">Grupo</p>
          <h1 id="h-page" className={cx('page-title display', styles.title)}>
            Campeões e Duplas
          </h1>
          <p className={cx('muted', styles.subtitle)}>
            Quem joga o quê, e com quem o grupo ganha mais.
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
        isLoading={isLoading}
        error={error}
        isEmpty={champions.length === 0}
        emptyMessage="Nenhuma partida registrada nesta fila ainda."
      >
        <GroupChampionsTable champions={champions} playersById={playersById} />
        <div className={styles.columns}>
          <DuoMatrix players={players.data ?? []} duos={duos} />
          <DuoRankings duos={duos} playersById={playersById} minGames={MIN_DUO_GAMES} />
        </div>
      </QueryState>
    </>
  )
}
