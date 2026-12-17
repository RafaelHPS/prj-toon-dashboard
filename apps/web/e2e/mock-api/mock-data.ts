/**
 * Deterministic fictional data shaped like the Supabase tables/views, so the site can run
 * (dev:mock, Playwright) without a real project. All players and matches are invented.
 */

type Row = Record<string, unknown>

interface MockParticipant extends Row {
  player_id: string | null
  puuid: string
  participant_index: number
  riot_id_game_name: string
  riot_id_tag_line: string
  champion_id: number
  champion_name: string
  champion_level: number
  team_id: number
  team_position: string
  is_win: boolean
  kills: number
  deaths: number
  assists: number
  total_minions_killed: number
  neutral_minions_killed: number
  gold_earned: number
  total_damage_dealt_to_champions: number
  vision_score: number
  item_ids: number[]
  summoner_spell_ids: number[]
}

export interface MockMatch extends Row {
  id: string
  riot_match_id: string
  queue_id: number
  game_mode: string
  game_start_at: string
  game_duration_seconds: number
  is_remake: boolean
  match_participants: MockParticipant[]
}

const FRIENDS = [
  {
    id: 'p-kaizen',
    game_name: 'Kaizen',
    tag_line: 'BR1',
    profile_icon_id: 588,
    summoner_level: 412,
    tier: 'DIAMOND',
    rank: 'II',
    mains: ['Ahri', 'Sylas', 'Ezreal'],
  },
  {
    id: 'p-maresia',
    game_name: 'Marésia',
    tag_line: 'TOON',
    profile_icon_id: 4901,
    summoner_level: 356,
    tier: 'EMERALD',
    rank: 'I',
    mains: ['Thresh', 'Nautilus', 'Leona'],
  },
  {
    id: 'p-bolinha',
    game_name: 'Bolinha',
    tag_line: 'BR1',
    profile_icon_id: 5367,
    summoner_level: 298,
    tier: 'EMERALD',
    rank: 'III',
    mains: ['Jinx', 'Kaisa', 'Caitlyn'],
  },
  {
    id: 'p-lumi',
    game_name: 'Lumi',
    tag_line: 'BR1',
    profile_icon_id: 29,
    summoner_level: 221,
    tier: 'PLATINUM',
    rank: 'I',
    mains: ['Lux', 'Syndra', 'Ahri'],
  },
  {
    id: 'p-zeca',
    game_name: 'ZecaSmurf',
    tag_line: '777',
    profile_icon_id: 1393,
    summoner_level: 507,
    tier: 'PLATINUM',
    rank: 'III',
    mains: ['Yasuo', 'Yone', 'LeeSin'],
  },
  {
    id: 'p-tchola',
    game_name: 'Tchola',
    tag_line: 'BR1',
    profile_icon_id: 3505,
    summoner_level: 189,
    tier: 'GOLD',
    rank: 'II',
    mains: ['Malphite', 'Garen', 'Darius'],
  },
] as const

const RANDOM_CHAMPIONS = [
  'Garen',
  'LeeSin',
  'Darius',
  'Vi',
  'Syndra',
  'Caitlyn',
  'Leona',
  'Thresh',
  'Ahri',
  'Jinx',
  'Yasuo',
  'Lux',
]
const POSITIONS = ['TOP', 'JUNGLE', 'MIDDLE', 'BOTTOM', 'UTILITY']
const ITEMS = [
  3089, 3020, 6672, 3006, 3031, 3071, 3157, 3135, 6653, 3165, 3111, 3047, 3742, 3065, 3153,
]
const QUEUES = [420, 420, 420, 440, 440, 400, 450]
const MATCH_COUNT = 48
const NOW = Date.parse('2026-11-29T15:00:00.000Z')

/** Mulberry32 — tiny seeded PRNG so every run produces the same data. */
function createRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296
  }
}

const random = createRandom(42)
const randomInt = (min: number, max: number): number => min + Math.floor(random() * (max - min + 1))
function pick<T>(items: readonly T[]): T {
  const item = items[Math.floor(random() * items.length)]
  if (item === undefined) throw new Error('pick() on empty list')
  return item
}

function buildParticipant(params: {
  index: number
  teamId: number
  isWin: boolean
  friend: (typeof FRIENDS)[number] | undefined
}): MockParticipant {
  const { index, teamId, isWin, friend } = params
  const champion = friend ? pick(friend.mains) : pick(RANDOM_CHAMPIONS)
  const items = Array.from({ length: randomInt(4, 6) }, () => pick(ITEMS))
  return {
    player_id: friend?.id ?? null,
    puuid: friend ? `puuid-${friend.id}` : `puuid-random-${index}-${randomInt(1, 1e6)}`,
    participant_index: index,
    riot_id_game_name: friend?.game_name ?? `Invocador${randomInt(100, 999)}`,
    riot_id_tag_line: friend?.tag_line ?? 'BR1',
    champion_id: 100 + RANDOM_CHAMPIONS.indexOf(champion),
    champion_name: champion,
    champion_level: randomInt(12, 18),
    team_id: teamId,
    team_position: POSITIONS[(index - 1) % 5] ?? '',
    is_win: isWin,
    kills: randomInt(0, isWin ? 14 : 9),
    deaths: randomInt(1, isWin ? 6 : 10),
    assists: randomInt(2, 18),
    total_minions_killed: randomInt(20, 260),
    neutral_minions_killed: randomInt(0, 40),
    gold_earned: randomInt(7_000, 16_000),
    total_damage_dealt_to_champions: randomInt(5_000, 38_000),
    vision_score: randomInt(8, 70),
    item_ids: [...items, 3340],
    summoner_spell_ids: [4, pick([14, 12, 7, 11])],
  }
}

function buildMatch(matchIndex: number): MockMatch {
  const friendCount = randomInt(1, 4)
  const friendsInMatch = [...FRIENDS].sort(() => random() - 0.5).slice(0, friendCount)
  const blueWins = random() < 0.56
  const participants = Array.from({ length: 10 }, (_, slot) => {
    const teamId = slot < 5 ? 100 : 200
    return buildParticipant({
      index: slot + 1,
      teamId,
      isWin: teamId === 100 ? blueWins : !blueWins,
      friend: slot < friendsInMatch.length ? friendsInMatch[slot] : undefined,
    })
  })
  return {
    id: `match-${matchIndex}`,
    riot_match_id: `BR1_30519${String(27_746 - matchIndex).padStart(5, '0')}`,
    queue_id: pick(QUEUES),
    game_mode: 'CLASSIC',
    game_start_at: new Date(
      NOW - matchIndex * 5.5 * 3_600_000 - randomInt(0, 3_000_000),
    ).toISOString(),
    game_duration_seconds: randomInt(1_200, 2_300),
    is_remake: false,
    match_participants: participants,
  }
}

export const MOCK_MATCHES: MockMatch[] = Array.from({ length: MATCH_COUNT }, (_, index) =>
  buildMatch(index),
)

export const MOCK_PLAYERS: Row[] = FRIENDS.map(
  ({ id, game_name, tag_line, profile_icon_id, summoner_level }) => ({
    id,
    game_name,
    tag_line,
    profile_icon_id,
    summoner_level,
  }),
)

function sumParticipants(rows: { participant: MockParticipant; match: MockMatch }[]): Row {
  const sum = (
    getValue: (row: { participant: MockParticipant; match: MockMatch }) => number,
  ): number => rows.reduce((total, row) => total + getValue(row), 0)
  return {
    games: rows.length,
    wins: rows.filter((row) => row.participant.is_win).length,
    kills: sum((row) => row.participant.kills),
    deaths: sum((row) => row.participant.deaths),
    assists: sum((row) => row.participant.assists),
    creep_score: sum(
      (row) => row.participant.total_minions_killed + row.participant.neutral_minions_killed,
    ),
    duration_seconds: sum((row) => row.match.game_duration_seconds),
  }
}

const friendRows = MOCK_MATCHES.flatMap((match) =>
  match.match_participants
    .filter((participant) => participant.player_id !== null)
    .map((participant) => ({ participant, match })),
)

function groupBy<T>(items: readonly T[], getKey: (item: T) => string): Map<string, T[]> {
  const groups = new Map<string, T[]>()
  items.forEach((item) => groups.set(getKey(item), [...(groups.get(getKey(item)) ?? []), item]))
  return groups
}

export const MOCK_QUEUE_STATS: Row[] = [
  ...groupBy(friendRows, (row) => `${row.participant.player_id}|${row.match.queue_id}`),
].map(([key, rows]) => {
  const [playerId, queueId] = key.split('|')
  return {
    player_id: playerId,
    queue_id: Number(queueId),
    ...sumParticipants(rows),
    gold_earned: rows.reduce((total, row) => total + row.participant.gold_earned, 0),
    damage_to_champions: rows.reduce(
      (total, row) => total + row.participant.total_damage_dealt_to_champions,
      0,
    ),
    vision_score: rows.reduce((total, row) => total + row.participant.vision_score, 0),
    last_played_at:
      rows
        .map((row) => row.match.game_start_at)
        .sort()
        .at(-1) ?? null,
  }
})

export const MOCK_CHAMPION_STATS: Row[] = [
  ...groupBy(
    friendRows,
    (row) => `${row.participant.player_id}|${row.match.queue_id}|${row.participant.champion_name}`,
  ),
].map(([key, rows]) => {
  const [playerId, queueId, championName] = key.split('|')
  return {
    player_id: playerId,
    queue_id: Number(queueId),
    champion_id: rows[0]?.participant.champion_id ?? 0,
    champion_name: championName,
    ...sumParticipants(rows),
  }
})

export const MOCK_DUO_STATS: Row[] = (() => {
  const pairs = new Map<string, { games: number; wins: number; last: string }>()
  MOCK_MATCHES.forEach((match) => {
    const friends = match.match_participants.filter((participant) => participant.player_id !== null)
    friends.forEach((first) => {
      friends.forEach((second) => {
        if (!first.player_id || !second.player_id || first.player_id >= second.player_id) return
        if (first.team_id !== second.team_id) return
        const key = `${first.player_id}|${second.player_id}|${match.queue_id}`
        const current = pairs.get(key) ?? { games: 0, wins: 0, last: '' }
        pairs.set(key, {
          games: current.games + 1,
          wins: current.wins + (first.is_win ? 1 : 0),
          last: current.last > match.game_start_at ? current.last : match.game_start_at,
        })
      })
    })
  })
  return [...pairs].map(([key, value]) => {
    const [playerId, partnerId, queueId] = key.split('|')
    return {
      player_id: playerId,
      partner_id: partnerId,
      queue_id: Number(queueId),
      games: value.games,
      wins: value.wins,
      last_played_at: value.last,
    }
  })
})()

const DIVISIONS = ['IV', 'III', 'II', 'I']
const TIERS = ['IRON', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'EMERALD', 'DIAMOND']

/** LP history climbing towards the friend's current rank over 30 days. */
export const MOCK_RANKED_SNAPSHOTS: Row[] = FRIENDS.flatMap((friend) => {
  const finalScore = (TIERS.indexOf(friend.tier) * 4 + DIVISIONS.indexOf(friend.rank)) * 100 + 47
  return ['RANKED_SOLO_5x5', 'RANKED_FLEX_SR'].flatMap((queueType, queueIndex) =>
    Array.from({ length: 20 }, (_, step) => {
      const score = Math.max(
        0,
        finalScore - queueIndex * 130 - (19 - step) * 15 + randomInt(-20, 20),
      )
      const division = Math.floor(score / 100)
      return {
        player_id: friend.id,
        queue_type: queueType,
        tier: TIERS[Math.floor(division / 4)] ?? 'IRON',
        rank: DIVISIONS[division % 4] ?? 'IV',
        league_points: score % 100,
        wins: 40 + step * 2,
        losses: 35 + step,
        captured_at: new Date(NOW - (19 - step) * 1.5 * 86_400_000).toISOString(),
      }
    }),
  )
})

export const MOCK_CURRENT_RANKS: Row[] = [
  ...groupBy(
    MOCK_RANKED_SNAPSHOTS,
    (row) => `${String(row.player_id)}|${String(row.queue_type)}`,
  ).values(),
]
  .map((rows) => rows.at(-1))
  .filter((row): row is Row => row !== undefined)

export const MOCK_SYNC_RUNS: Row[] = [
  {
    finished_at: new Date(NOW - 40 * 60_000).toISOString(),
    status: 'SUCCESS',
    matches_inserted: 7,
  },
]
