import { describe, expect, it } from 'vitest'

import { loadEnvConfig } from '@ingest/config/env.config'

const validEnv = {
  RIOT_API_KEY: 'RGAPI-12345678-abcd-ef00-1234-567890abcdef',
  SUPABASE_URL: 'https://project.supabase.co',
  SUPABASE_SECRET_KEY: 'sb_secret_abcdefghijklmnopqrstuvwxyz',
}

describe('loadEnvConfig', () => {
  it('applies defaults', () => {
    const config = loadEnvConfig(validEnv)
    expect(config.MAX_MATCHES_PER_PLAYER).toBe(100)
    expect(config.BACKFILL_DAYS).toBe(30)
    expect(config.RIOT_RATE_LIMITS).toEqual([
      { limit: 20, intervalMs: 1_000 },
      { limit: 100, intervalMs: 120_000 },
    ])
  })

  it('fails fast without leaking secret values', () => {
    const invalidKey = 'not-a-riot-key-secret-value'
    expect(() => loadEnvConfig({ ...validEnv, RIOT_API_KEY: invalidKey })).toThrow(/RIOT_API_KEY/)
    expect(() => loadEnvConfig({ ...validEnv, RIOT_API_KEY: invalidKey })).not.toThrow(
      new RegExp(invalidKey),
    )
  })

  it('reports missing variables', () => {
    expect(() => loadEnvConfig({})).toThrow(/SUPABASE_URL/)
  })
})
