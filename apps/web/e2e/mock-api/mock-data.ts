/**
 * Deterministic fictional data shaped like the Supabase tables and the `friend_participations`
 * view, so the site can run (dev:mock, Playwright) without a real project. Every player, match
 * and augment name here is invented. Dates are relative to "now" so every period has data.
 */

type Row = Record<string, unknown>

/** Queues the view keeps (https://static.developer.riotgames.com/docs/lol/queues.json). */
const QueueId = { RANKED_SOLO: 420, RANKED_FLEX: 440, ARAM: 450, ARAM_MAYHEM: 2400 } as const
const VIEW_QUEUE_IDS: readonly number[] = Object.values(QueueId)
/** Most games are ARAM or ranked; a few are ARAM: Mayhem, the only queue with augments. */
const QUEUE_ROTATION = [QueueId.ARAM, QueueId.RANKED_SOLO, QueueId.ARAM, QueueId.RANKED_FLEX]
/** URF: a queue the view leaves out. */
const OTHER_QUEUE_ID = 900
const MATCH_COUNT = 170
const HISTORY_DAYS = 110
const AUGMENTS_PER_PLAYER = 4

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
  is_win: boolean
  kills: number
  deaths: number
  assists: number
  total_minions_killed: number
  neutral_minions_killed: number
  gold_earned: number
  total_damage_dealt_to_champions: number
  pentakills: number
  item_ids: number[]
  augment_ids: number[]
}

interface MockTeam extends Row {
  team_id: number
  is_win: boolean
  tower_kills: number
}

export interface MockMatch extends Row {
  id: string
  riot_match_id: string
  queue_id: number
  game_version: string
  game_start_at: string
  game_duration_seconds: number
  is_remake: boolean
  match_participants: MockParticipant[]
  match_teams: MockTeam[]
}

const FRIENDS = [
  {
    id: 'p-kaizen',
    game_name: 'Kaizen',
    tag_line: 'BR1',
    profile_icon_id: 588,
    summoner_level: 412,
    skill: 0.08,
  },
  {
    id: 'p-maresia',
    game_name: 'Marésia',
    tag_line: 'TOON',
    profile_icon_id: 4901,
    summoner_level: 356,
    skill: 0.06,
  },
  {
    id: 'p-bolinha',
    game_name: 'Bolinha',
    tag_line: 'BR1',
    profile_icon_id: 5367,
    summoner_level: 298,
    skill: 0.02,
  },
  {
    id: 'p-lumi',
    game_name: 'Lumi',
    tag_line: 'BR1',
    profile_icon_id: 29,
    summoner_level: 221,
    skill: 0.04,
  },
  {
    id: 'p-zeca',
    game_name: 'ZecaSmurf',
    tag_line: '777',
    profile_icon_id: 1393,
    summoner_level: 507,
    skill: -0.02,
  },
  {
    id: 'p-tchola',
    game_name: 'Tchola',
    tag_line: 'BR1',
    profile_icon_id: 3505,
    summoner_level: 189,
    skill: -0.05,
  },
] as const

// Data Dragon ids (used to build image URLs), so they must match real champion ids.
const CHAMPIONS = [
  { id: 81, name: 'Ezreal' },
  { id: 222, name: 'Jinx' },
  { id: 37, name: 'Sona' },
  { id: 777, name: 'Yone' },
  { id: 63, name: 'Brand' },
  { id: 99, name: 'Lux' },
  { id: 14, name: 'Sion' },
  { id: 45, name: 'Veigar' },
  { id: 21, name: 'MissFortune' },
  { id: 201, name: 'Braum' },
  { id: 103, name: 'Ahri' },
  { id: 101, name: 'Xerath' },
  { id: 10, name: 'Kayle' },
  { id: 157, name: 'Yasuo' },
  { id: 54, name: 'Malphite' },
  { id: 86, name: 'Garen' },
] as const

const ITEMS = [3089, 3020, 3157, 6655, 3135, 3165, 3031, 3006, 3087, 3046, 6672, 3071, 3075, 3065]

const SILVER_AUGMENTS = Array.from({ length: 10 }, (_, index) => 1_001 + index)
const GOLD_AUGMENTS = Array.from({ length: 10 }, (_, index) => 2_001 + index)
const PRISMATIC_AUGMENTS = Array.from({ length: 6 }, (_, index) => 3_001 + index)

/** Small deterministic PRNG (mulberry32) so every run produces the same data. */
function createRandom(seed: number): () => number {
  let state = seed
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let value = Math.imul(state ^ (state >>> 15), 1 | state)
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value
    return ((value ^ (value >>> 14)) >>> 0) / 4_294_967_296
  }
}

const random = createRandom(20_261_129)
const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)] as T
const between = (min: number, max: number): number => Math.floor(min + random() * (max - min + 1))

function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items]
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1))
    ;[copy[index], copy[swap]] = [copy[swap] as T, copy[index] as T]
  }
  return copy
}

/** Formation sizes weighted like a real group: lots of duos, some full fives. */
function pickFormationSize(): number {
  const roll = random()
  if (roll < 0.22) return 1
  if (roll < 0.5) return 2
  if (roll < 0.72) return 3
  if (roll < 0.86) return 4
  return 5
}

/**
 * Most nights the same core plays together (so formations reach their minimum games);
 * the rest of the time anyone can show up.
 */
const CORE_ORDER = ['p-kaizen', 'p-lumi', 'p-zeca', 'p-bolinha', 'p-maresia', 'p-tchola']

function pickFriends(size: number): (typeof FRIENDS)[number][] {
  if (random() < 0.6) {
    return CORE_ORDER.slice(0, size).flatMap((id) => FRIENDS.filter((friend) => friend.id === id))
  }
  return shuffle(FRIENDS).slice(0, size)
}

function pickAugments(): number[] {
  return Array.from({ length: AUGMENTS_PER_PLAYER }, () => {
    const roll = random()
    if (roll < 0.18) return pick(PRISMATIC_AUGMENTS)
    if (roll < 0.62) return pick(GOLD_AUGMENTS)
    return pick(SILVER_AUGMENTS)
  })
}

interface ParticipantSeed {
  index: number
  teamId: number
  isWin: boolean
  friend: (typeof FRIENDS)[number] | undefined
  champion: (typeof CHAMPIONS)[number]
  durationMinutes: number
  hasAugments: boolean
}

function buildParticipant({
  index,
  teamId,
  isWin,
  friend,
  champion,
  durationMinutes,
  hasAugments,
}: ParticipantSeed): MockParticipant {
  const kills = between(2, 22)
  return {
    player_id: friend?.id ?? null,
    puuid: friend ? `puuid-${friend.id}` : `puuid-stranger-${index}-${between(1, 9_999_999)}`,
    participant_index: index,
    riot_id_game_name: friend?.game_name ?? `Invocador${between(100, 999)}`,
    riot_id_tag_line: friend?.tag_line ?? 'BR1',
    champion_id: champion.id,
    champion_name: champion.name,
    champion_level: 18,
    team_id: teamId,
    is_win: isWin,
    kills,
    deaths: between(3, 14),
    assists: between(8, 40),
    total_minions_killed: between(20, 80),
    neutral_minions_killed: 0,
    gold_earned: between(8_000, 15_000),
    total_damage_dealt_to_champions: between(1_100, 3_000) * durationMinutes,
    pentakills: kills > 18 && random() < 0.3 ? 1 : 0,
    item_ids: shuffle(ITEMS).slice(0, 6),
    augment_ids: hasAugments ? pickAugments() : [],
  }
}

function buildMatch(matchIndex: number, now: number): MockMatch {
  // Newest first; the first match is about an hour old.
  const ageMs = 60 * 60 * 1000 + (matchIndex / MATCH_COUNT) * HISTORY_DAYS * 24 * 60 * 60 * 1000
  const startAt = new Date(now - ageMs - between(0, 50) * 60 * 1000)
  const durationSeconds = between(14 * 60, 24 * 60)
  const friendTeamId = random() < 0.5 ? 100 : 200
  const friends = pickFriends(pickFormationSize())
  // No queue repeats a champion inside one match.
  const champions = shuffle(CHAMPIONS).slice(0, 10)
  const skill = friends.reduce((total, friend) => total + friend.skill, 0) / friends.length
  const friendsWin = random() < 0.5 + skill + (friends.length - 1) * 0.02
  const queueId =
    matchIndex === 7
      ? OTHER_QUEUE_ID
      : matchIndex % 10 === 9
        ? QueueId.ARAM_MAYHEM
        : (QUEUE_ROTATION[matchIndex % QUEUE_ROTATION.length] ?? QueueId.ARAM)

  const participants = Array.from({ length: 10 }, (_, index) => {
    const teamId = index < 5 ? 100 : 200
    const slot = index % 5
    const friend = teamId === friendTeamId ? friends[slot] : undefined
    return buildParticipant({
      index: index + 1,
      teamId,
      isWin: teamId === friendTeamId ? friendsWin : !friendsWin,
      friend,
      champion: champions[index] as (typeof CHAMPIONS)[number],
      durationMinutes: Math.round(durationSeconds / 60),
      hasAugments: queueId === QueueId.ARAM_MAYHEM,
    })
  })

  const winnerTeamId = friendsWin ? friendTeamId : friendTeamId === 100 ? 200 : 100
  return {
    id: `m-${matchIndex}`,
    riot_match_id: `BR1_30518${String(11_203 + matchIndex)}`,
    queue_id: queueId,
    game_version: '16.24.712.1234',
    game_start_at: startAt.toISOString(),
    game_duration_seconds: durationSeconds,
    is_remake: false,
    match_participants: participants,
    match_teams: [100, 200].map((teamId) => ({
      team_id: teamId,
      is_win: teamId === winnerTeamId,
      tower_kills: teamId === winnerTeamId ? between(3, 5) : between(0, 3),
    })),
  }
}

const NOW = Date.now()

export const MOCK_MATCHES: MockMatch[] = Array.from({ length: MATCH_COUNT }, (_, index) =>
  buildMatch(index, NOW),
)

export const MOCK_PLAYERS: Row[] = FRIENDS.map((friend) => {
  const player: Row = { ...friend }
  delete player.skill
  return player
})

/** Same shape and filters as the SQL view (tracked queues, no remakes, friends only). */
export const MOCK_FRIEND_PARTICIPATIONS: Row[] = MOCK_MATCHES.filter(
  (match) => VIEW_QUEUE_IDS.includes(match.queue_id) && !match.is_remake,
).flatMap((match) =>
  match.match_participants
    .filter((participant) => participant.player_id !== null)
    .map((participant) => ({
      match_id: match.id,
      riot_match_id: match.riot_match_id,
      game_start_at: match.game_start_at,
      game_duration_seconds: match.game_duration_seconds,
      player_id: participant.player_id,
      champion_id: participant.champion_id,
      champion_name: participant.champion_name,
      team_id: participant.team_id,
      is_win: participant.is_win,
      kills: participant.kills,
      deaths: participant.deaths,
      assists: participant.assists,
      creep_score: participant.total_minions_killed + participant.neutral_minions_killed,
      gold_earned: participant.gold_earned,
      damage_to_champions: participant.total_damage_dealt_to_champions,
      pentakills: participant.pentakills,
      item_ids: participant.item_ids,
      augment_ids: participant.augment_ids,
      queue_id: match.queue_id,
      teammate_player_ids: match.match_participants
        .filter(
          (mate) =>
            mate.team_id === participant.team_id &&
            mate.player_id !== null &&
            mate.player_id !== participant.player_id,
        )
        .map((mate) => mate.player_id)
        .sort(),
    })),
)

const RARITY_NAMES = { SILVER: 'prata', GOLD: 'ouro', PRISMATIC: 'prismático' } as const

export const MOCK_AUGMENTS: Row[] = [
  ...SILVER_AUGMENTS.map((id, index) => ({ id, rarity: 'SILVER' as const, index })),
  ...GOLD_AUGMENTS.map((id, index) => ({ id, rarity: 'GOLD' as const, index })),
  ...PRISMATIC_AUGMENTS.map((id, index) => ({ id, rarity: 'PRISMATIC' as const, index })),
].map(({ id, rarity, index }) => ({
  riot_augment_id: id,
  name: `Aumento fictício de ${RARITY_NAMES[rarity]} ${index + 1}`,
  rarity,
  icon_path: null,
}))

export const MOCK_SYNC_RUNS: Row[] = [
  {
    finished_at: new Date(NOW - 20 * 60 * 1000).toISOString(),
    status: 'SUCCESS',
    matches_inserted: 3,
  },
]
