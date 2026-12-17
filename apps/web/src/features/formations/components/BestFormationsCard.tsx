import { ButtonLink } from '@/components/ui/ButtonLink'
import { PlayerInitials } from '@/components/ui/PlayerInitials'
import { getPlayerName, joinNames } from '@/features/players/utils/player-names.util'
import { cx } from '@/utils/class-names.util'
import { formatPercent } from '@/utils/format.util'

import styles from './BestFormationsCard.module.css'

import type { Formation, FormationSize } from '@/features/formations/types'
import type { Player } from '@/features/players/types'

const BEST_LABELS: Record<FormationSize, string> = {
  2: 'Melhor dupla',
  3: 'Melhor trio',
  4: 'Melhor quarteto',
  5: 'Melhor quinteto',
}

interface BestFormationsCardProps {
  best: readonly { size: FormationSize; formation: Formation | undefined }[]
  playersById: ReadonlyMap<string, Player>
  formationsPath: string
}

/** "Quem mais vence junto": the best duo, trio, quartet and five of the period. */
export function BestFormationsCard({
  best,
  playersById,
  formationsPath,
}: BestFormationsCardProps): React.JSX.Element {
  return (
    <section aria-labelledby="h-best-formations" className={cx('card', styles.card)}>
      <h2 id="h-best-formations" className="card-title display">
        Quem mais vence junto
      </h2>
      <dl className={styles.list}>
        {best.map(({ size, formation }) => {
          const names = formation?.playerIds.map((id) => getPlayerName(playersById, id)) ?? []
          return (
            <div key={size} className={styles.row}>
              <dt className="label">{BEST_LABELS[size]}</dt>
              <dd className={cx('num', styles.score)}>
                {formation ? (
                  <>
                    <span className="win-text strong">{formatPercent(formation.winRate)}</span>
                    <span className="subtle">{` · ${formation.games} jogos`}</span>
                  </>
                ) : (
                  <span className="subtle">poucos jogos juntos</span>
                )}
              </dd>
              {formation && (
                <dd className={cx('cell', styles.names)}>
                  <PlayerInitials names={names} />
                  <span className="strong">{joinNames(names)}</span>
                </dd>
              )}
            </div>
          )
        })}
      </dl>
      <ButtonLink to={formationsPath} className={styles.action}>
        Ver todas as formações
      </ButtonLink>
    </section>
  )
}
