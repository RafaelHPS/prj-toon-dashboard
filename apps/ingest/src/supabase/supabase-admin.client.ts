import { createClient } from '@supabase/supabase-js'

import type { EnvConfig } from '@ingest/config/env.config'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@toon/shared'

export type AdminClient = SupabaseClient<Database>

/**
 * Server-side client authenticated with the secret key (bypasses RLS).
 * Lives only in the worker / GitHub Secrets — never in the web bundle.
 */
export function createAdminClient(
  config: Pick<EnvConfig, 'SUPABASE_URL' | 'SUPABASE_SECRET_KEY'>,
): AdminClient {
  return createClient<Database>(config.SUPABASE_URL, config.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  })
}

/** Throws a descriptive error when a Supabase call failed. */
export function assertNoError(error: { message: string } | null, operation: string): void {
  if (error) throw new Error(`Supabase ${operation} failed: ${error.message}`)
}
