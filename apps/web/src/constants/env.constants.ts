import { z } from 'zod'

const publicEnvSchema = z.object({
  VITE_SUPABASE_URL: z.url(),
  VITE_SUPABASE_ANON_KEY: z.string().min(20),
})

export type PublicEnv = z.infer<typeof publicEnvSchema>

/**
 * Public build-time configuration. Only the Supabase URL and the anon/publishable key belong
 * here — both are safe to ship because RLS restricts that key to read-only access.
 */
export function readPublicEnv(source: Record<string, unknown> = import.meta.env): PublicEnv {
  const parsed = publicEnvSchema.safeParse(source)
  if (parsed.success) return parsed.data
  const missing = parsed.error.issues.map((issue) => issue.path.join('.')).join(', ')
  throw new Error(`Missing or invalid public env: ${missing}. See apps/web/.env.example.`)
}
