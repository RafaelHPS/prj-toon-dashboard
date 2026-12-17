import { PostgrestClient } from '@supabase/postgrest-js'

import { readPublicEnv } from '@/constants/env.constants'

import type { Database } from '@toon/shared'

/**
 * The site only reads through PostgREST, so it uses `postgrest-js` directly instead of the full
 * `supabase-js` (auth, realtime and storage would add ~100 kB to the bundle for nothing).
 */
export type PublicClient = PostgrestClient<Database>

let client: PublicClient | null = null

const REQUEST_TIMEOUT_MS = 15_000

/** Lazily creates the single read-only client used by every feature service. */
export function getSupabaseClient(): PublicClient {
  if (client) return client
  const env = readPublicEnv()
  client = new PostgrestClient<Database>(`${env.VITE_SUPABASE_URL}/rest/v1`, {
    headers: {
      apikey: env.VITE_SUPABASE_ANON_KEY,
      Authorization: `Bearer ${env.VITE_SUPABASE_ANON_KEY}`,
    },
    timeout: REQUEST_TIMEOUT_MS,
  })
  return client
}

/** Throws a user-safe error when a query failed (details stay in `cause` for debugging). */
export function assertQuerySucceeded(error: { message: string } | null, resource: string): void {
  if (error) throw new Error(`Não foi possível carregar ${resource}.`, { cause: error })
}
