import { z } from 'zod'

/** A Riot ID such as `Faker#KR1`, split into its two parts. */
export interface RiotId {
  gameName: string
  tagLine: string
}

// Riot rules: game name 3–16 chars, tag line 3–5 alphanumeric chars.
const riotIdSchema = z.object({
  gameName: z.string().trim().min(3).max(16),
  tagLine: z
    .string()
    .trim()
    .regex(/^[\p{L}\p{N}]{3,5}$/u),
})

/**
 * Parses `GameName#TAG` into its parts.
 * @throws Error when the input is not a valid Riot ID.
 */
export function parseRiotId(input: string): RiotId {
  const separatorIndex = input.lastIndexOf('#')
  if (separatorIndex < 0) throw new Error(`Invalid Riot ID "${input}": expected GameName#TAG`)

  const parsed = riotIdSchema.safeParse({
    gameName: input.slice(0, separatorIndex),
    tagLine: input.slice(separatorIndex + 1),
  })
  if (!parsed.success) throw new Error(`Invalid Riot ID "${input}": ${parsed.error.message}`)
  return parsed.data
}

/** Formats a Riot ID for display: `GameName#TAG`. */
export function formatRiotId({ gameName, tagLine }: RiotId): string {
  return `${gameName}#${tagLine}`
}

/** URL-safe slug used in routes: `GameName-TAG` (encoded). */
export function toRiotIdSlug({ gameName, tagLine }: RiotId): string {
  return encodeURIComponent(`${gameName}-${tagLine}`)
}

/** Reverses {@link toRiotIdSlug}. The tag line never contains `-`, so split on the last one. */
export function fromRiotIdSlug(slug: string): RiotId | null {
  const decoded = decodeURIComponent(slug)
  const separatorIndex = decoded.lastIndexOf('-')
  if (separatorIndex <= 0) return null
  return {
    gameName: decoded.slice(0, separatorIndex),
    tagLine: decoded.slice(separatorIndex + 1),
  }
}
