import { pino } from 'pino'

import type { Logger } from 'pino'

/**
 * Structured JSON logger (guide §14). Known secret-bearing fields are redacted defensively,
 * even though the code never logs them on purpose.
 */
export function createLogger(level: string): Logger {
  return pino({
    level,
    base: { service: 'toon-ingest' },
    timestamp: pino.stdTimeFunctions.isoTime,
    redact: {
      paths: ['apiKey', 'RIOT_API_KEY', 'SUPABASE_SECRET_KEY', 'headers["X-Riot-Token"]'],
      censor: '[REDACTED]',
    },
  })
}

export type { Logger }
