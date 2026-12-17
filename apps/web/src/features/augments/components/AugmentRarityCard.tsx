import { AugmentRarityMark } from '@/features/augments/components/AugmentIcons'
import { AUGMENT_RARITY_LABELS } from '@/features/augments/utils/augment-rarity.util'
import { formatPercent } from '@/utils/format.util'

import styles from './AugmentRarityCard.module.css'

import type { AugmentRaritySummary } from '@/features/augments/utils/augment-rarity.util'

interface AugmentRarityCardProps {
  summary: AugmentRaritySummary
}

const RARITY_COLORS = {
  SILVER: 'var(--augment-silver)',
  GOLD: 'var(--augment-gold)',
  PRISMATIC: 'var(--augment-prismatic)',
} as const

/** Share of augment picks per rarity and the win rate when that rarity was picked. */
export function AugmentRarityCard({ summary }: AugmentRarityCardProps): React.JSX.Element {
  return (
    <section aria-labelledby="h-augments" className="card">
      <div className="card-header">
        <div>
          <h2 id="h-augments" className="card-title display">
            Aumentos por raridade
          </h2>
          <p className="card-subtitle">
            Parte das escolhas e taxa de vitória quando escolheu cada raridade
          </p>
        </div>
      </div>
      <div className="card-body">
        {summary.knownPicks === 0 ? (
          <p className="muted">
            {summary.unknownPicks > 0
              ? 'A raridade dos aumentos escolhidos ainda não está no catálogo.'
              : 'Nenhum aumento registrado neste período.'}
          </p>
        ) : (
          <ul className={styles.list}>
            {summary.shares.map((share) => (
              <li key={share.rarity} className={styles.row}>
                <span className="cell strong">
                  <AugmentRarityMark rarity={share.rarity} />
                  {AUGMENT_RARITY_LABELS[share.rarity]}
                </span>
                <span className={styles.track} aria-hidden="true">
                  <span
                    style={{
                      width: `${Math.round(share.pickShare * 100)}%`,
                      background: RARITY_COLORS[share.rarity],
                    }}
                  />
                </span>
                <span className="muted num">{`${formatPercent(share.pickShare)} das escolhas`}</span>
                <span className="num strong">{`${formatPercent(share.winRate)} de vitórias`}</span>
              </li>
            ))}
          </ul>
        )}
        {summary.knownPicks > 0 && summary.unknownPicks > 0 && (
          <p className="subtle caption">{`${summary.unknownPicks} escolhas sem raridade conhecida ficaram de fora.`}</p>
        )}
      </div>
    </section>
  )
}
