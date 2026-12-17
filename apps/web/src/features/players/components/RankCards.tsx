import { TierEmblem } from '@/components/ui/TierEmblem'
import { cx } from '@/utils/class-names.util'
import { formatPercent } from '@/utils/format.util'
import { formatRank } from '@/utils/rank.util'

import styles from './RankCards.module.css'

import type { PlayerRank, RankedQueueType } from '@/features/players/types'

interface RankCardsProps {
  ranks: readonly PlayerRank[]
}

const QUEUES: readonly { queueType: RankedQueueType; label: string }[] = [
  { queueType: 'RANKED_SOLO_5x5', label: 'Ranqueada Solo/Duo' },
  { queueType: 'RANKED_FLEX_SR', label: 'Ranqueada Flex' },
]

/** Current Solo/Duo and Flex rank side by side. */
export function RankCards({ ranks }: RankCardsProps): React.JSX.Element {
  return (
    <section aria-label="Elo atual" className={styles.grid}>
      {QUEUES.map(({ queueType, label }) => {
        const rank = ranks.find((candidate) => candidate.queueType === queueType)
        const games = rank ? rank.wins + rank.losses : 0
        return (
          <div key={queueType} className={cx('card', styles.card)}>
            <TierEmblem tier={rank?.tier} size={56} />
            <div>
              <p className="label">{label}</p>
              <p className={cx('display', styles.rank)}>
                {rank ? formatRank(rank) : 'Sem elo'}{' '}
                {rank && <span className={cx('num', styles.points)}>{rank.leaguePoints} PDL</span>}
              </p>
              <p className={cx('muted num', styles.small)}>
                {rank
                  ? `${rank.wins}V ${rank.losses}D · ${formatPercent(games === 0 ? 0 : rank.wins / games)} de vitórias`
                  : 'Nenhuma partida ranqueada nesta temporada'}
              </p>
            </div>
          </div>
        )
      })}
    </section>
  )
}
