import { z } from 'zod'

const rateLimitWindowSchema = z
  .string()
  .regex(/^\d+:\d+$/, 'expected "<requests>:<intervalMs>"')
  .transform((window) => {
    const [limit, intervalMs] = window.split(':').map(Number)
    return { limit: limit ?? 0, intervalMs: intervalMs ?? 0 }
  })

const envSchema = z.object({
  RIOT_API_KEY: z.string().regex(/^RGAPI-[\w-]+$/, 'must be a Riot API key (RGAPI-...)'),
  SUPABASE_URL: z.url(),
  SUPABASE_SECRET_KEY: z.string().min(20),
  // Personal and development keys share these limits: 20 req/1s and 100 req/2min.
  RIOT_RATE_LIMITS: z
    .string()
    .default('20:1000,100:120000')
    .transform((value) => value.split(','))
    .pipe(z.array(rateLimitWindowSchema).min(1)),
  MAX_MATCHES_PER_PLAYER: z.coerce.number().int().min(1).max(1000).default(100),
  BACKFILL_DAYS: z.coerce.number().int().min(1).max(365).default(30),
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace', 'silent']).default('info'),
})

export type EnvConfig = z.infer<typeof envSchema>

/**
 * Validates process environment variables at startup and fails fast with a readable message
 * (equivalent to ConfigService.getOrThrow in the guide). Secret values are never printed.
 */
export function loadEnvConfig(source: NodeJS.ProcessEnv = process.env): EnvConfig {
  const parsed = envSchema.safeParse(source)
  if (parsed.success) return parsed.data

  const problems = parsed.error.issues
    .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
    .join('; ')
  throw new Error(`Invalid environment configuration — ${problems}`)
}
