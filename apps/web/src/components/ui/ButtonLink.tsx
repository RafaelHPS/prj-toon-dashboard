import { Link } from 'react-router'

import { cx } from '@/utils/class-names.util'

import styles from './ButtonLink.module.css'

import type { ReactNode } from 'react'

interface ButtonLinkProps {
  to: string
  children: ReactNode
  className?: string | undefined
  'aria-label'?: string
}

/** Secondary button look for in-app navigation (a real link, so it works with middle-click). */
export function ButtonLink({
  to,
  children,
  className,
  'aria-label': ariaLabel,
}: ButtonLinkProps): React.JSX.Element {
  return (
    <Link to={to} className={cx(styles.button, className)} aria-label={ariaLabel}>
      {children}
    </Link>
  )
}
