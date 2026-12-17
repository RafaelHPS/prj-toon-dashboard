import { cx } from '@/utils/class-names.util'

import styles from './FormStreak.module.css'

interface FormStreakProps {
  /** Most recent first. */
  results: readonly boolean[]
}

/** Last results as V/D letters (not color alone), with a sentence for screen readers. */
export function FormStreak({ results }: FormStreakProps): React.JSX.Element {
  if (results.length === 0) return <span className="subtle">—</span>

  const wins = results.filter(Boolean).length
  return (
    <>
      <span className="sr-only">
        {`Últimas ${results.length} partidas: ${wins} vitórias e ${results.length - wins} derrotas`}
      </span>
      <span className={styles.row} aria-hidden="true">
        {results.map((isWin, index) => (
          <span
            key={index}
            className={cx(styles.result, isWin ? styles.win : styles.loss)}
            title={isWin ? 'Vitória' : 'Derrota'}
          >
            {isWin ? 'V' : 'D'}
          </span>
        ))}
      </span>
    </>
  )
}
