import { z } from 'zod'

import { AugmentRarity } from '@/features/augments/types'
import { assertQuerySucceeded, getSupabaseClient } from '@/services/supabase.client'

import type { Augment } from '@/features/augments/types'

const augmentSchema = z
  .object({
    riot_augment_id: z.number(),
    name: z.string(),
    rarity: z.enum(AugmentRarity).nullable(),
    icon_path: z.string().nullable(),
  })
  .transform((row): Augment => ({
    riotAugmentId: row.riot_augment_id,
    name: row.name,
    rarity: row.rarity,
    iconPath: row.icon_path,
  }))

/** Augment catalog keyed by the id stored in match_participants.augment_ids. */
export async function fetchAugments(): Promise<ReadonlyMap<number, Augment>> {
  const { data, error } = await getSupabaseClient()
    .from('augments')
    .select('riot_augment_id, name, rarity, icon_path')
  assertQuerySucceeded(error, 'os aumentos')
  return new Map(
    z
      .array(augmentSchema)
      .parse(data)
      .map((augment) => [augment.riotAugmentId, augment]),
  )
}
