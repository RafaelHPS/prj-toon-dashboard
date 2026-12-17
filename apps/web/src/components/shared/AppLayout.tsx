import { Suspense } from 'react'
import { Outlet } from 'react-router'

import { AppFooter } from '@/components/shared/AppFooter'
import { AppHeader } from '@/components/shared/AppHeader'
import { QueryState } from '@/components/ui/QueryState'
import { cx } from '@/utils/class-names.util'

import styles from './AppLayout.module.css'

/** Page chrome shared by every route; lazy pages suspend inside <main>. */
export function AppLayout(): React.JSX.Element {
  return (
    <div className={styles.shell}>
      <a href="#conteudo" className={styles.skipLink}>
        Pular para o conteúdo
      </a>
      <AppHeader />
      <main id="conteudo" className={cx('wrap', styles.main)}>
        <Suspense
          fallback={
            <QueryState isLoading error={null}>
              {null}
            </QueryState>
          }
        >
          <Outlet />
        </Suspense>
      </main>
      <AppFooter />
    </div>
  )
}
