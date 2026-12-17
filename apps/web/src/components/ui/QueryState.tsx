import styles from './QueryState.module.css'

import type { ReactNode } from 'react'

interface QueryStateProps {
  isLoading: boolean
  error: Error | null
  isEmpty?: boolean
  emptyMessage?: string
  loadingMessage?: string
  children: ReactNode
}

/**
 * Renders loading / error / empty states for a query. Messages live in an `aria-live`
 * region so screen readers announce them (WCAG 4.1.3).
 */
export function QueryState({
  isLoading,
  error,
  isEmpty = false,
  emptyMessage = 'Nenhum dado ainda.',
  loadingMessage = 'Carregando…',
  children,
}: QueryStateProps): React.JSX.Element {
  if (isLoading) {
    return (
      <p className={styles.message} role="status" aria-live="polite">
        {loadingMessage}
      </p>
    )
  }
  if (error) {
    return (
      <p className={styles.error} role="alert">
        {error.message}
      </p>
    )
  }
  if (isEmpty) {
    return (
      <p className={styles.message} role="status" aria-live="polite">
        {emptyMessage}
      </p>
    )
  }
  return <>{children}</>
}
