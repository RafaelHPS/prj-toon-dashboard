import { AugmentRarityMark } from '@/features/augments/components/AugmentIcons'
import {
  AUGMENT_RARITY_LABELS,
  AUGMENT_RARITY_ORDER,
} from '@/features/augments/utils/augment-rarity.util'

import styles from './MatchLegend.module.css'

interface MatchLegendProps {
  showAugments: boolean
}

/** Explains the "Amigo" tag and, when the match has augments, their rarity colors in words. */
export function MatchLegend({ showAugments }: MatchLegendProps): React.JSX.Element {
  return (
    <ul className={styles.legend} aria-label="Legenda">
      <li>
        <span className={styles.tag} aria-hidden="true">
          ★ Amigo
        </span>
        jogador do grupo
      </li>
      {showAugments && (
        <>
          <li>Raridade dos aumentos:</li>
          {AUGMENT_RARITY_ORDER.map((rarity) => (
            <li key={rarity}>
              <AugmentRarityMark rarity={rarity} />
              {AUGMENT_RARITY_LABELS[rarity]}
            </li>
          ))}
        </>
      )}
    </ul>
  )
}
