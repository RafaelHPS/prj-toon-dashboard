import { ScrollArea } from '@/components/ui/ScrollArea'
import { cx } from '@/utils/class-names.util'
import { formatPercent } from '@/utils/format.util'

import styles from './DuoMatrix.module.css'

import type { DuoSummary } from '@/features/duos/types'
import type { Player } from '@/features/players/types'

interface DuoMatrixProps {
  players: readonly Player[]
  duos: readonly DuoSummary[]
}

const LEGEND = [
  { label: 'abaixo de 45%', background: 'var(--color-loss-tint-strong)' },
  { label: '45–49%', background: 'var(--color-loss-tint)' },
  { label: '50–54%', background: 'var(--color-win-tint)' },
  { label: '55% ou mais', background: 'var(--color-win-tint-strong)' },
] as const

/** Win-rate tint for a pair; the number is always printed too, so color is never the only cue. */
function getCellBackground(winRate: number): string {
  if (winRate >= 0.55) return 'var(--color-win-tint-strong)'
  if (winRate >= 0.5) return 'var(--color-win-tint)'
  if (winRate >= 0.45) return 'var(--color-loss-tint)'
  return 'var(--color-loss-tint-strong)'
}

export function DuoMatrix({ players, duos }: DuoMatrixProps): React.JSX.Element {
  const findDuo = (firstId: string, secondId: string): DuoSummary | undefined =>
    duos.find(
      (duo) =>
        (duo.playerId === firstId && duo.partnerId === secondId) ||
        (duo.playerId === secondId && duo.partnerId === firstId),
    )

  return (
    <section aria-labelledby="h-duos" className={cx('card', styles.card)}>
      <div className={styles.header}>
        <div>
          <h2 id="h-duos" className="section-title display">
            Sinergia de duplas
          </h2>
          <p className={cx('muted', styles.small)}>
            Taxa de vitória e jogos juntos de cada par, no mesmo time
          </p>
        </div>
        <ul aria-label="Legenda" className={styles.legend}>
          {LEGEND.map((item) => (
            <li key={item.label}>
              <span
                aria-hidden="true"
                className={styles.swatch}
                style={{ background: item.background }}
              />
              {item.label}
            </li>
          ))}
        </ul>
      </div>
      <ScrollArea label={'Matriz de duplas'}>
        <table className={styles.matrix}>
          <caption className="sr-only">
            Matriz de duplas: cada célula mostra a taxa de vitória e o número de jogos do par
          </caption>
          <thead>
            <tr>
              <td />
              {players.map((player) => (
                <th key={player.id} scope="col">
                  {player.gameName}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {players.map((rowPlayer) => (
              <tr key={rowPlayer.id}>
                <th scope="row" className={styles.rowHeader}>
                  {rowPlayer.gameName}
                </th>
                {players.map((columnPlayer) => {
                  if (rowPlayer.id === columnPlayer.id) {
                    return (
                      <td key={columnPlayer.id} className={styles.self}>
                        <span className="subtle" aria-hidden="true">
                          —
                        </span>
                        <span className="sr-only">mesmo jogador</span>
                      </td>
                    )
                  }
                  const duo = findDuo(rowPlayer.id, columnPlayer.id)
                  if (!duo) {
                    return (
                      <td key={columnPlayer.id} className={styles.empty}>
                        <span className="subtle" aria-hidden="true">
                          —
                        </span>
                        <span className="sr-only">nunca jogaram juntos</span>
                      </td>
                    )
                  }
                  return (
                    <td
                      key={columnPlayer.id}
                      style={{ background: getCellBackground(duo.winRate) }}
                    >
                      <div className={cx('num', styles.rate)}>{formatPercent(duo.winRate)}</div>
                      <div className={cx('num', styles.games)}>{`${duo.games} jogos`}</div>
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </ScrollArea>
    </section>
  )
}
