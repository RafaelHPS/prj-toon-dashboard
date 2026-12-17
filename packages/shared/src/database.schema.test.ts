import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

import { PGlite } from '@electric-sql/pglite'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { Database } from './database.types'

type PublicSchema = Database['public']
type ColumnsOf<T> = Record<keyof T, true>

// `satisfies ColumnsOf<Row>` makes the compiler reject any column missing from (or extra to)
// the TypeScript types; the test then compares the same list with the real database.
const EXPECTED_COLUMNS = {
  players: {
    id: true,
    puuid: true,
    game_name: true,
    tag_line: true,
    platform: true,
    profile_icon_id: true,
    summoner_level: true,
    is_active: true,
    last_synced_at: true,
    created_at: true,
    updated_at: true,
  } satisfies ColumnsOf<PublicSchema['Tables']['players']['Row']>,
  matches: {
    id: true,
    riot_match_id: true,
    platform_id: true,
    queue_id: true,
    game_mode: true,
    game_version: true,
    game_start_at: true,
    game_duration_seconds: true,
    is_remake: true,
    created_at: true,
    updated_at: true,
  } satisfies ColumnsOf<PublicSchema['Tables']['matches']['Row']>,
  match_participants: {
    id: true,
    match_id: true,
    player_id: true,
    puuid: true,
    participant_index: true,
    riot_id_game_name: true,
    riot_id_tag_line: true,
    champion_id: true,
    champion_name: true,
    champion_level: true,
    team_id: true,
    team_position: true,
    is_win: true,
    kills: true,
    deaths: true,
    assists: true,
    total_minions_killed: true,
    neutral_minions_killed: true,
    gold_earned: true,
    total_damage_dealt_to_champions: true,
    vision_score: true,
    item_ids: true,
    summoner_spell_ids: true,
    created_at: true,
    updated_at: true,
  } satisfies ColumnsOf<PublicSchema['Tables']['match_participants']['Row']>,
  ranked_snapshots: {
    id: true,
    player_id: true,
    queue_type: true,
    tier: true,
    rank: true,
    league_points: true,
    wins: true,
    losses: true,
    captured_at: true,
    created_at: true,
    updated_at: true,
  } satisfies ColumnsOf<PublicSchema['Tables']['ranked_snapshots']['Row']>,
  sync_runs: {
    id: true,
    started_at: true,
    finished_at: true,
    status: true,
    matches_inserted: true,
    error_message: true,
    created_at: true,
    updated_at: true,
  } satisfies ColumnsOf<PublicSchema['Tables']['sync_runs']['Row']>,
  player_queue_stats: {
    player_id: true,
    queue_id: true,
    games: true,
    wins: true,
    kills: true,
    deaths: true,
    assists: true,
    creep_score: true,
    gold_earned: true,
    damage_to_champions: true,
    vision_score: true,
    duration_seconds: true,
    last_played_at: true,
  } satisfies ColumnsOf<PublicSchema['Views']['player_queue_stats']['Row']>,
  player_champion_stats: {
    player_id: true,
    queue_id: true,
    champion_id: true,
    champion_name: true,
    games: true,
    wins: true,
    kills: true,
    deaths: true,
    assists: true,
    creep_score: true,
    duration_seconds: true,
  } satisfies ColumnsOf<PublicSchema['Views']['player_champion_stats']['Row']>,
  duo_stats: {
    player_id: true,
    partner_id: true,
    queue_id: true,
    games: true,
    wins: true,
    last_played_at: true,
  } satisfies ColumnsOf<PublicSchema['Views']['duo_stats']['Row']>,
  player_current_ranks: {
    player_id: true,
    queue_type: true,
    tier: true,
    rank: true,
    league_points: true,
    wins: true,
    losses: true,
    captured_at: true,
  } satisfies ColumnsOf<PublicSchema['Views']['player_current_ranks']['Row']>,
}

const MIGRATIONS_DIR = join(import.meta.dirname, '../../../supabase/migrations')

// Roles and grants that exist on every Supabase project but not in a bare Postgres.
const SUPABASE_BOOTSTRAP_SQL = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  grant usage on schema public to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
`

interface ParticipantSeed {
  matchId: string
  playerId: string | null
  puuid: string
  teamId: number
  isWin: boolean
}

let db: PGlite

async function insertMatch(riotMatchId: string, queueId = 420): Promise<string> {
  const result = await db.query<{ id: string }>(
    `insert into public.matches (riot_match_id, platform_id, queue_id, game_mode, game_version,
       game_start_at, game_duration_seconds)
     values ($1, 'BR1', $2, 'CLASSIC', '15.1.1', now(), 1800) returning id`,
    [riotMatchId, queueId],
  )
  const row = result.rows[0]
  if (!row) throw new Error('insert match returned no row')
  return row.id
}

async function insertParticipant(seed: ParticipantSeed): Promise<void> {
  await db.query(
    `insert into public.match_participants (match_id, player_id, puuid, participant_index,
       champion_id, champion_name, champion_level, team_id, is_win, kills, deaths, assists,
       total_minions_killed, neutral_minions_killed, gold_earned, total_damage_dealt_to_champions,
       vision_score)
     values ($1, $2, $3, 1, 157, 'Yasuo', 18, $4, $5, 10, 2, 5, 200, 10, 12000, 25000, 20)`,
    [seed.matchId, seed.playerId, seed.puuid, seed.teamId, seed.isWin],
  )
}

async function insertPlayer(gameName: string, puuid: string): Promise<string> {
  const result = await db.query<{ id: string }>(
    `insert into public.players (game_name, tag_line, puuid) values ($1, 'BR1', $2) returning id`,
    [gameName, puuid],
  )
  const row = result.rows[0]
  if (!row) throw new Error('insert player returned no row')
  return row.id
}

beforeAll(async () => {
  db = new PGlite()
  await db.exec(SUPABASE_BOOTSTRAP_SQL)
  const migrationFiles = readdirSync(MIGRATIONS_DIR)
    .filter((fileName) => fileName.endsWith('.sql'))
    .sort()
  for (const fileName of migrationFiles) {
    await db.exec(readFileSync(join(MIGRATIONS_DIR, fileName), 'utf8'))
  }
})

afterAll(async () => {
  await db.close()
})

describe('database schema', () => {
  it.each(Object.entries(EXPECTED_COLUMNS))(
    '%s columns match database.types.ts',
    async (relation, columns) => {
      const result = await db.query<{ column_name: string }>(
        `select column_name from information_schema.columns
       where table_schema = 'public' and table_name = $1`,
        [relation],
      )
      const actualColumns = result.rows.map((row) => row.column_name).sort()
      expect(actualColumns).toEqual(Object.keys(columns).sort())
    },
  )

  it('rejects case-insensitive duplicate Riot IDs', async () => {
    await insertPlayer('CaseTest', 'puuid-case-1')
    await expect(insertPlayer('casetest', 'puuid-case-2')).rejects.toThrow(/uq_players_riot_id/)
  })
})

describe('stats views', () => {
  it('aggregates player stats and duo pairs, excluding opponents', async () => {
    const alice = await insertPlayer('Alice', 'puuid-alice')
    const bob = await insertPlayer('Bob', 'puuid-bob')
    const carol = await insertPlayer('Carol', 'puuid-carol')
    const matchId = await insertMatch('BR1_1')
    await insertParticipant({
      matchId,
      playerId: alice,
      puuid: 'puuid-alice',
      teamId: 100,
      isWin: true,
    })
    await insertParticipant({
      matchId,
      playerId: bob,
      puuid: 'puuid-bob',
      teamId: 100,
      isWin: true,
    })
    await insertParticipant({
      matchId,
      playerId: carol,
      puuid: 'puuid-carol',
      teamId: 200,
      isWin: false,
    })

    const stats = await db.query<{ games: number; wins: number; kills: number }>(
      `select games, wins, kills from public.player_queue_stats where player_id = $1`,
      [alice],
    )
    expect(stats.rows).toEqual([{ games: 1, wins: 1, kills: 10 }])

    const duos = await db.query<{ games: number; wins: number }>(
      `select games, wins from public.duo_stats
       where (player_id = $1 and partner_id = $2) or (player_id = $2 and partner_id = $1)`,
      [alice, bob],
    )
    expect(duos.rows).toEqual([{ games: 1, wins: 1 }])

    const opponents = await db.query(
      `select 1 from public.duo_stats where $1 in (player_id, partner_id) and $2 in (player_id, partner_id)`,
      [alice, carol],
    )
    expect(opponents.rows).toHaveLength(0)
  })

  it('links participants stored before the friend was added', async () => {
    const matchId = await insertMatch('BR1_2')
    await insertParticipant({
      matchId,
      playerId: null,
      puuid: 'puuid-late',
      teamId: 100,
      isWin: true,
    })
    await insertPlayer('LateFriend', 'puuid-late')

    const result = await db.query<{ linked: number }>(
      'select public.link_participants_to_players() as linked',
    )
    expect(result.rows[0]?.linked).toBe(1)
  })
})

describe('ingest_match function', () => {
  const matchPayload = {
    riot_match_id: 'BR1_RPC',
    platform_id: 'BR1',
    queue_id: 450,
    game_mode: 'ARAM',
    game_version: '15.2.1',
    game_start_at: '2026-11-01T20:00:00.000Z',
    game_duration_seconds: 1200,
    is_remake: false,
  }
  const participantPayload = {
    player_id: null,
    puuid: 'puuid-rpc',
    participant_index: 1,
    riot_id_game_name: 'Rpc',
    riot_id_tag_line: 'BR1',
    champion_id: 1,
    champion_name: 'Annie',
    champion_level: 18,
    team_id: 100,
    team_position: '',
    is_win: true,
    kills: 1,
    deaths: 2,
    assists: 3,
    total_minions_killed: 10,
    neutral_minions_killed: 0,
    gold_earned: 9000,
    total_damage_dealt_to_champions: 30000,
    vision_score: 5,
    item_ids: [3089, 3020],
    summoner_spell_ids: [4, 32],
  }

  it('inserts a match with participants and is idempotent', async () => {
    const callIngest = (): Promise<unknown> =>
      db.query('select public.ingest_match($1::jsonb, $2::jsonb)', [
        JSON.stringify(matchPayload),
        JSON.stringify([participantPayload]),
      ])
    await callIngest()
    await callIngest()

    const rows = await db.query<{ item_ids: number[]; game_mode: string }>(
      `select mp.item_ids, m.game_mode from public.match_participants mp
       join public.matches m on m.id = mp.match_id where m.riot_match_id = 'BR1_RPC'`,
    )
    expect(rows.rows).toEqual([{ item_ids: [3089, 3020], game_mode: 'ARAM' }])
  })
})

describe('row level security (anon key)', () => {
  it('allows reading public tables and views', async () => {
    await db.exec('set role anon')
    try {
      const players = await db.query('select id from public.players')
      const stats = await db.query('select * from public.player_queue_stats')
      expect(players.rows.length).toBeGreaterThan(0)
      expect(stats.rows.length).toBeGreaterThan(0)
    } finally {
      await db.exec('reset role')
    }
  })

  it.each([
    ["insert into public.players (game_name, tag_line) values ('Hacker', 'BR1')"],
    ['update public.matches set queue_id = 0'],
    ['delete from public.match_participants'],
  ])('denies writes: %s', async (statement) => {
    await db.exec('set role anon')
    try {
      await expect(db.exec(statement)).rejects.toThrow(/permission denied/)
    } finally {
      await db.exec('reset role')
    }
  })

  it('hides sync_runs.error_message and the worker helper function', async () => {
    await db.exec('set role anon')
    try {
      await expect(db.query('select error_message from public.sync_runs')).rejects.toThrow(
        /permission denied/,
      )
      await expect(
        db.query('select status, finished_at from public.sync_runs'),
      ).resolves.toBeDefined()
      await expect(db.query('select public.link_participants_to_players()')).rejects.toThrow(
        /permission denied/,
      )
      await expect(db.query("select public.ingest_match('{}', '[]')")).rejects.toThrow(
        /permission denied/,
      )
    } finally {
      await db.exec('reset role')
    }
  })
})
