import { cx } from '@/utils/class-names.util'

import styles from './StatTile.module.css'

import type { ReactNode } from 'react'

interface StatTileProps {
  label: string
  value: ReactNode
  hint?: ReactNode
  /** "card" = summary card on the home page; "well" = compact tile inside another card. */
  variant?: 'card' | 'well'
  valueColor?: string
}

/** A labelled number, as a <dl> pair so the label stays associated with its value. */
export function StatTile({
  label,
  value,
  hint,
  variant = 'card',
  valueColor,
}: StatTileProps): React.JSX.Element {
  return (
    <dl className={cx(styles.tile, variant === 'card' ? cx('card', styles.card) : styles.well)}>
      <dt className="label">{label}</dt>
      <dd
        className={cx('display num', variant === 'card' ? styles.valueLarge : styles.valueSmall)}
        style={valueColor ? { color: valueColor } : undefined}
      >
        {value}
      </dd>
      {hint !== undefined && <dd className={cx('muted num', styles.hint)}>{hint}</dd>}
    </dl>
  )
}
