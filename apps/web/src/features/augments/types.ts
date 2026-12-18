export const AugmentRarity = {
  SILVER: 'SILVER',
  GOLD: 'GOLD',
  PRISMATIC: 'PRISMATIC',
} as const

export type AugmentRarity = (typeof AugmentRarity)[keyof typeof AugmentRarity]

export interface Augment {
  riotAugmentId: number
  name: string
  /** Null while the catalog has no confirmed rarity for this augment. */
  rarity: AugmentRarity | null
  iconPath: string | null
}
