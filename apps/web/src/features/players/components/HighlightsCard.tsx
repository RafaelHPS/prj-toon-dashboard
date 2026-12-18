import { getPlayerName } from '@/features/players/utils/player-names.util'
import { cx } from '@/utils/class-names.util'
import { formatInteger, formatPercent } from '@/utils/format.util'

import styles from './HighlightsCard.module.css'

import type { Player } from '@/features/players/types'
import type { WeeklyHighlights } from '@/features/players/utils/highlights.util'
import type { ReactNode } from 'react'

interface HighlightsCardProps {
  highlights: WeeklyHighlights
  playersById: ReadonlyMap<string, Player>
}

/** "Destaques da semana": always the last 7 days, whatever period the page shows. */
export function HighlightsCard({
  highlights,
  playersById,
}: HighlightsCardProps): React.JSX.Element {
  const name = (playerId: string): string => getPlayerName(playersById, playerId)
  const { mostGames, bestWinRate, maxDamage, mostPentakills } = highlights

  const rows: { label: string; value: ReactNode }[] = [
    {
      label: 'Mais partidas',
      value: mostGames && `${name(mostGames.playerId)} · ${mostGames.value}`,
    },
    {
      label: 'Maior taxa de vitória',
      value: bestWinRate && (
        <>
          {`${name(bestWinRate.playerId)} · ${formatPercent(bestWinRate.value)} `}
          <span className="subtle">{`(${bestWinRate.games})`}</span>
        </>
      ),
    },
    {
      label: 'Maior dano numa partida',
      value: maxDamage && (
        <>
          {`${name(maxDamage.playerId)} · ${formatInteger(maxDamage.damage)} `}
          <span className="subtle">{`(${maxDamage.championName})`}</span>
        </>
      ),
    },
    {
      label: 'Pentakills',
      value: mostPentakills && `${name(mostPentakills.playerId)} · ${mostPentakills.value}`,
    },
  ]

  return (
    <section aria-labelledby="h-highlights" className={cx('card', styles.card)}>
      <h2 id="h-highlights" className="card-title display">
        Destaques da semana
      </h2>
      <dl className={styles.list}>
        {rows.map((row) => (
          <div key={row.label} className={styles.row}>
            <dt className="muted">{row.label}</dt>
            <dd className={cx('num strong', styles.value)}>
              {row.value ?? <span className="subtle">—</span>}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
