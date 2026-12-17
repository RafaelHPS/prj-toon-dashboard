import { z } from 'zod'

import { assertQuerySucceeded, getSupabaseClient } from '@/services/supabase.client'

export interface SyncStatus {
  finishedAt: string
  status: 'SUCCESS' | 'FAILED'
  matchesInserted: number
}

const syncStatusSchema = z
  .object({
    finished_at: z.string(),
    status: z.enum(['SUCCESS', 'FAILED']),
    matches_inserted: z.number(),
  })
  .transform((row): SyncStatus => ({
    finishedAt: row.finished_at,
    status: row.status,
    matchesInserted: row.matches_inserted,
  }))

/** Last finished ingestion run, shown as "atualizado em…". */
export async function fetchLastSync(): Promise<SyncStatus | null> {
  const { data, error } = await getSupabaseClient()
    .from('sync_runs')
    .select('finished_at, status, matches_inserted')
    .not('finished_at', 'is', null)
    .order('finished_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  assertQuerySucceeded(error, 'o status da atualização')
  return data === null ? null : syncStatusSchema.parse(data)
}
