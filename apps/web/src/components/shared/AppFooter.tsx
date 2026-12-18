import { BrandLogo } from '@/components/shared/BrandLogo'
import { cx } from '@/utils/class-names.util'

import bigoddevLogo from '@/assets/brand/bigoddev-logo.png'

import styles from './AppFooter.module.css'

/** Footer with the legal notice required by the Riot Games developer policy (kept in English). */
export function AppFooter(): React.JSX.Element {
  const year = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <div className={cx('wrap', styles.inner)}>
        <div className={styles.legal}>
          <BrandLogo isCompact />
          <p lang="en" className={cx('subtle', styles.small)}>
            Toon Dashboard isn&apos;t endorsed by Riot Games and doesn&apos;t reflect the views or
            opinions of Riot Games or anyone officially involved in producing or managing Riot Games
            properties. Riot Games, and all associated properties are trademarks or registered
            trademarks of Riot Games, Inc.
          </p>
        </div>
        <div className={cx('subtle', styles.small, styles.meta)}>
          <span>Dados: API da Riot Games · Ícones: Data Dragon</span>
          <span>Projeto pessoal, sem fins lucrativos</span>
          <p className={styles.signature}>
            {/* Decorative: the text next to it already names the brand. */}
            <img src={bigoddevLogo} alt="" width={40} height={40} className={styles.logo} />
            <span>
              {`© ${year} `}
              <span className={styles.wordmark}>
                bigod<span className={styles.dev}>dev</span>
              </span>
            </span>
          </p>
        </div>
      </div>
    </footer>
  )
}
