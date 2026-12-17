import { cx } from '@/utils/class-names.util'
import { formatPercent } from '@/utils/format.util'

import styles from './DuoRankings.module.css'

import type { DuoSummary } from '@/features/duos/types'
import type { Player } from '@/features/players/types'

interface DuoRankingsProps {
  duos: readonly DuoSummary[]
  playersById: ReadonlyMap<string, Player>
  minGames: number
}

const BEST_COUNT = 5
const WORST_COUNT = 3

/** Best and worst pairs with at least `minGames` together. */
export function DuoRankings({ duos, playersById, minGames }: DuoRankingsProps): React.JSX.Element {
  const eligible = duos.filter((duo) => duo.games >= minGames)
  const best = [...eligible]
    .sort((first, second) => second.winRate - first.winRate)
    .slice(0, BEST_COUNT)
  const worst = [...eligible]
    .sort((first, second) => first.winRate - second.winRate)
    .filter((duo) => duo.winRate < 0.5)
    .slice(0, WORST_COUNT)
  const pairName = (duo: DuoSummary): string =>
    [duo.playerId, duo.partnerId].map((id) => playersById.get(id)?.gameName ?? '?').join(' + ')

  return (
    <aside aria-labelledby="h-best-duos" className={cx('card', styles.card)}>
      <h2 id="h-best-duos" className="card-title">
        Melhores duplas
      </h2>
      <p className={cx('subtle', styles.note)}>{`Mínimo de ${minGames} jogos juntos`}</p>
      {best.length === 0 ? (
        <p className="muted">Ainda não há duplas com jogos suficientes.</p>
      ) : (
        <ol className={styles.list}>
          {best.map((duo, index) => (
            <li key={`${duo.playerId}-${duo.partnerId}`} className={styles.item}>
              <span className={cx('display num', styles.position)}>{index + 1}</span>
              <span className={styles.pair}>{pairName(duo)}</span>
              <span className="num">
                <span className={styles.winRate}>{formatPercent(duo.winRate)}</span>{' '}
                <span className="subtle">{`· ${duo.games} jogos`}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
      {worst.length > 0 && (
        <>
          <h2 className={cx('card-title', styles.secondTitle)}>Duplas a evitar</h2>
          <ol className={styles.list}>
            {worst.map((duo) => (
              <li key={`${duo.playerId}-${duo.partnerId}`} className={styles.item}>
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-loss-text)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  aria-hidden="true"
                >
                  <path d="M12 5v14M6 13l6 6 6-6" />
                </svg>
                <span className={styles.pair}>{pairName(duo)}</span>
                <span className="num">
                  <span className={styles.lossRate}>{formatPercent(duo.winRate)}</span>{' '}
                  <span className="subtle">{`· ${duo.games} jogos`}</span>
                </span>
              </li>
            ))}
          </ol>
        </>
      )}
    </aside>
  )
}
