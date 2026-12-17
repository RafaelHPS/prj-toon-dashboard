import { loadEnvConfig } from '@ingest/config/env.config'
import { createLogger } from '@ingest/config/logger.config'
import { RateLimiter } from '@ingest/riot/rate-limiter'
import { RiotApiClient } from '@ingest/riot/riot-api.client'
import { createAdminClient } from '@ingest/supabase/supabase-admin.client'
import {
  createMatchesRepository,
  createPlayersRepository,
  createRankedRepository,
  createSyncRunsRepository,
} from '@ingest/supabase/supabase.repositories'

import type { EnvConfig } from '@ingest/config/env.config'
import type { SyncDependencies } from '@ingest/sync/sync.types'

export interface Composition {
  config: EnvConfig
  deps: SyncDependencies
}

/** Wires the real implementations together from environment variables. */
export function composeDependencies(): Composition {
  const config = loadEnvConfig()
  const supabase = createAdminClient(config)

  return {
    config,
    deps: {
      riotApi: new RiotApiClient({
        apiKey: config.RIOT_API_KEY,
        rateLimiter: new RateLimiter(config.RIOT_RATE_LIMITS),
      }),
      playersRepository: createPlayersRepository(supabase),
      matchesRepository: createMatchesRepository(supabase),
      rankedRepository: createRankedRepository(supabase),
      syncRunsRepository: createSyncRunsRepository(supabase),
      logger: createLogger(config.LOG_LEVEL),
    },
  }
}
