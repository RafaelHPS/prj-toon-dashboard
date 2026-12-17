import { describeAugments, getAugmentRarity } from '@/features/augments/utils/augment-rarity.util'

import styles from './AugmentIcons.module.css'

import type { Augment, AugmentRarity } from '@/features/augments/types'

interface AugmentIconsProps {
  augmentIds: readonly number[]
  augmentsById: ReadonlyMap<number, Augment>
}

const RARITY_CLASS: Record<AugmentRarity, string | undefined> = {
  SILVER: styles.silver,
  GOLD: styles.gold,
  PRISMATIC: styles.prismatic,
}

/**
 * Augments as rarity-colored rings (border + "+" in the rarity color). Color is not the only
 * cue: the sentence for screen readers spells out each rarity, and the legend does on screen.
 */
export function AugmentIcons({ augmentIds, augmentsById }: AugmentIconsProps): React.JSX.Element {
  return (
    <span className={styles.row}>
      <span className="sr-only">{describeAugments(augmentIds, augmentsById)}</span>
      {augmentIds.map((augmentId, index) => {
        const rarity = getAugmentRarity(augmentId, augmentsById)
        const name = augmentsById.get(augmentId)?.name
        return (
          <span
            key={`${augmentId}-${index}`}
            className={`${styles.augment} ${rarity ? (RARITY_CLASS[rarity] ?? '') : styles.unknown}`}
            title={name}
            aria-hidden="true"
          >
            +
          </span>
        )
      })}
    </span>
  )
}

interface AugmentRarityMarkProps {
  rarity: AugmentRarity
}

/** Single ring used in legends and the rarity card. */
export function AugmentRarityMark({ rarity }: AugmentRarityMarkProps): React.JSX.Element {
  return (
    <span className={`${styles.augment} ${RARITY_CLASS[rarity] ?? ''}`} aria-hidden="true">
      +
    </span>
  )
}
