/** Centralized TanStack Query keys so invalidation and caching stay consistent. */
export const QUERY_KEYS = {
  players: ['players'] as const,
  playerQueueStats: ['player-queue-stats'] as const,
  currentRanks: ['current-ranks'] as const,
  rankHistory: (playerId: string) => ['rank-history', playerId] as const,
  recentMatches: (limit: number, playerId?: string) =>
    ['recent-matches', limit, playerId ?? 'group'] as const,
  matchDetail: (riotMatchId: string) => ['match-detail', riotMatchId] as const,
  championStats: (playerId?: string) => ['champion-stats', playerId ?? 'group'] as const,
  duoStats: ['duo-stats'] as const,
  lastSync: ['last-sync'] as const,
  dataDragonVersion: ['data-dragon-version'] as const,
  summonerSpells: (version: string) => ['summoner-spells', version] as const,
}

// Data only changes every 6 hours (ingestion cron), so aggressive caching is safe.
export const DEFAULT_STALE_TIME_MS = 5 * 60 * 1000
export const STATIC_ASSET_STALE_TIME_MS = 24 * 60 * 60 * 1000
