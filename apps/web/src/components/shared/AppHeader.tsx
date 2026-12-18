import { Link, NavLink } from 'react-router'

import { BrandLogo } from '@/components/shared/BrandLogo'
import { ROUTES } from '@/constants/routes.constants'
import { useLastSync } from '@/hooks/useLastSync'
import { cx } from '@/utils/class-names.util'
import { formatDateTime } from '@/utils/format.util'

import styles from './AppHeader.module.css'

const NAV_ITEMS = [
  { to: ROUTES.home, label: 'Grupo', end: true },
  { to: ROUTES.players, label: 'Jogadores', end: false },
  { to: ROUTES.formations, label: 'Formações e Campeões', end: false },
] as const

export function AppHeader(): React.JSX.Element {
  const { data: lastSync } = useLastSync()

  return (
    <header className={styles.header}>
      <div className={cx('wrap', styles.inner)}>
        <Link to={ROUTES.home} className={styles.brand} aria-label="Toon Dashboard, início">
          <BrandLogo />
        </Link>
        <nav aria-label="Principal" className={styles.nav}>
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={cx(styles.navLink)}>
              {item.label}
            </NavLink>
          ))}
        </nav>
        {/* Always rendered (with a placeholder) so the header height never shifts (CLS). */}
        <p className={styles.sync} aria-live="polite">
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 1 1-2.64-6.36" />
            <path d="M21 4v5h-5" />
          </svg>
          <span>
            {lastSync ? `Atualizado em ${formatDateTime(lastSync.finishedAt)}` : 'Atualizando…'}
          </span>
        </p>
      </div>
    </header>
  )
}
