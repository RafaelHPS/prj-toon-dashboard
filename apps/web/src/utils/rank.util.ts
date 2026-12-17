const TIER_ORDER = [
  'IRON',
  'BRONZE',
  'SILVER',
  'GOLD',
  'PLATINUM',
  'EMERALD',
  'DIAMOND',
  'MASTER',
  'GRANDMASTER',
  'CHALLENGER',
] as const

const DIVISION_ORDER = ['IV', 'III', 'II', 'I'] as const

const TIER_LABELS: Record<string, string> = {
  IRON: 'Ferro',
  BRONZE: 'Bronze',
  SILVER: 'Prata',
  GOLD: 'Ouro',
  PLATINUM: 'Platina',
  EMERALD: 'Esmeralda',
  DIAMOND: 'Diamante',
  MASTER: 'Mestre',
  GRANDMASTER: 'Grão-Mestre',
  CHALLENGER: 'Desafiante',
}

// Master+ have no divisions; LP is uncapped there.
const APEX_TIERS: ReadonlySet<string> = new Set(['MASTER', 'GRANDMASTER', 'CHALLENGER'])
const POINTS_PER_DIVISION = 100

export interface RankLike {
  tier: string
  rank: string
  leaguePoints: number
}

/** CSS color token of a tier (falls back to the neutral border color when unranked). */
export function getTierColor(tier: string | undefined): string {
  if (!tier || !(tier in TIER_LABELS)) return 'var(--color-border)'
  return `var(--tier-${tier.toLowerCase()})`
}

/** Short label used on chart axes: "Esm. I", "Dia. IV", "Mestre". */
export function formatRankShort({ tier, rank }: Pick<RankLike, 'tier' | 'rank'>): string {
  const tierLabel = getTierLabel(tier)
  if (APEX_TIERS.has(tier)) return tierLabel
  const shortTier = tierLabel.length > 5 ? `${tierLabel.slice(0, 3)}.` : tierLabel
  return `${shortTier} ${rank}`
}

/** Inverse of {@link getRankScore} for chart ticks (division boundaries only). */
export function getRankFromScore(score: number): Pick<RankLike, 'tier' | 'rank'> {
  const divisionNumber = Math.floor(score / POINTS_PER_DIVISION)
  const tierIndex = Math.min(
    Math.floor(divisionNumber / DIVISION_ORDER.length),
    TIER_ORDER.indexOf('MASTER'),
  )
  const tier = TIER_ORDER[tierIndex] ?? 'IRON'
  const rank = DIVISION_ORDER[divisionNumber % DIVISION_ORDER.length] ?? 'IV'
  return { tier, rank: APEX_TIERS.has(tier) ? 'I' : rank }
}

/** "Ouro II · 45 PDL" from a {@link getRankScore} value (chart tooltips). */
export function formatRankScore(score: number): string {
  const rank = getRankFromScore(score)
  const leaguePoints = APEX_TIERS.has(rank.tier)
    ? score - TIER_ORDER.indexOf('MASTER') * DIVISION_ORDER.length * POINTS_PER_DIVISION
    : score % POINTS_PER_DIVISION
  return `${formatRank(rank)} · ${Math.round(leaguePoints)} PDL`
}

/** Translates a Riot tier (GOLD) to its Portuguese label (Ouro). */
export function getTierLabel(tier: string): string {
  return TIER_LABELS[tier] ?? tier
}

/** "Ouro II" / "Mestre" (apex tiers have no division). */
export function formatRank({ tier, rank }: Pick<RankLike, 'tier' | 'rank'>): string {
  const tierLabel = getTierLabel(tier)
  return APEX_TIERS.has(tier) ? tierLabel : `${tierLabel} ${rank}`
}

/**
 * Monotonic score used to sort players and plot LP across divisions:
 * each division is worth 100 points, apex tiers stack LP on top of Diamond I.
 */
export function getRankScore({ tier, rank, leaguePoints }: RankLike): number {
  const tierIndex = TIER_ORDER.findIndex((tierName) => tierName === tier)
  if (tierIndex < 0) return -1
  const divisionsBelowTier = tierIndex * DIVISION_ORDER.length
  if (APEX_TIERS.has(tier)) {
    const firstApexIndex = TIER_ORDER.indexOf('MASTER') * DIVISION_ORDER.length
    return firstApexIndex * POINTS_PER_DIVISION + leaguePoints
  }
  const divisionIndex = Math.max(
    DIVISION_ORDER.findIndex((division) => division === rank),
    0,
  )
  return (divisionsBelowTier + divisionIndex) * POINTS_PER_DIVISION + leaguePoints
}
