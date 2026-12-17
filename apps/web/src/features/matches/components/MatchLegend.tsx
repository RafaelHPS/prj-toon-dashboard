import { AugmentRarityMark } from '@/features/augments/components/AugmentIcons'
import {
  AUGMENT_RARITY_LABELS,
  AUGMENT_RARITY_ORDER,
} from '@/features/augments/utils/augment-rarity.util'

import styles from './MatchLegend.module.css'

/** Explains the "Amigo" tag and the augment rarity colors in words. */
export function MatchLegend(): React.JSX.Element {
  return (
    <ul className={styles.legend} aria-label="Legenda">
      <li>
        <span className={styles.tag} aria-hidden="true">
          ★ Amigo
        </span>
        jogador do grupo
      </li>
      <li>Raridade dos aumentos:</li>
      {AUGMENT_RARITY_ORDER.map((rarity) => (
        <li key={rarity}>
          <AugmentRarityMark rarity={rarity} />
          {AUGMENT_RARITY_LABELS[rarity]}
        </li>
      ))}
    </ul>
  )
}
