import { assertNoError } from '@ingest/supabase/supabase-admin.client'

import type { AdminClient } from '@ingest/supabase/supabase-admin.client'
import type {
  MatchesRepository,
  PlayersRepository,
  SyncRunsRepository,
} from '@ingest/supabase/repositories.types'

// PostgREST URLs have a length limit, so `in (...)` filters are chunked.
const IN_FILTER_CHUNK_SIZE = 100

/** Supabase-backed implementation of the players repository. */
export function createPlayersRepository(client: AdminClient): PlayersRepository {
  return {
    async listActive() {
      const { data, error } = await client
        .from('players')
        .select('id, puuid, game_name, tag_line, platform, last_synced_at')
        .eq('is_active', true)
        .order('game_name')
      assertNoError(error, 'list players')
      return data ?? []
    },
    async update(playerId, changes) {
      const { error } = await client.from('players').update(changes).eq('id', playerId)
      assertNoError(error, 'update player')
    },
    async insert({ gameName, tagLine, platform, puuid }) {
      const { data, error } = await client
        .from('players')
        .upsert(
          { game_name: gameName, tag_line: tagLine, platform, puuid, is_active: true },
          { onConflict: 'puuid' },
        )
        .select('id')
        .single()
      assertNoError(error, 'insert player')
      if (!data) throw new Error('Supabase insert player returned no row')
      return data.id
    },
  }
}

/** Supabase-backed implementation of the matches repository. */
export function createMatchesRepository(client: AdminClient): MatchesRepository {
  return {
    async findExistingRiotMatchIds(riotMatchIds) {
      const existing = new Set<string>()
      for (let start = 0; start < riotMatchIds.length; start += IN_FILTER_CHUNK_SIZE) {
        const chunk = riotMatchIds.slice(start, start + IN_FILTER_CHUNK_SIZE)
        const { data, error } = await client
          .from('matches')
          .select('riot_match_id')
          .in('riot_match_id', chunk)
        assertNoError(error, 'find existing matches')
        data?.forEach((row) => existing.add(row.riot_match_id))
      }
      return existing
    },
    async ingestMatch({ match, participants, teams }) {
      const { error } = await client.rpc('ingest_match', {
        p_match: match,
        p_participants: participants,
        p_teams: teams,
      })
      assertNoError(error, `ingest match ${match.riot_match_id}`)
    },
    async linkParticipantsToPlayers() {
      const { data, error } = await client.rpc('link_participants_to_players')
      assertNoError(error, 'link participants')
      return data ?? 0
    },
  }
}

/** Supabase-backed implementation of the sync runs repository. */
export function createSyncRunsRepository(client: AdminClient): SyncRunsRepository {
  return {
    async start() {
      const { data, error } = await client.from('sync_runs').insert({}).select('id').single()
      assertNoError(error, 'start sync run')
      if (!data) throw new Error('Supabase start sync run returned no row')
      return data.id
    },
    async finish(syncRunId, { status, matchesInserted, errorMessage }) {
      const { error } = await client
        .from('sync_runs')
        .update({
          status,
          matches_inserted: matchesInserted,
          error_message: errorMessage,
          finished_at: new Date().toISOString(),
        })
        .eq('id', syncRunId)
      assertNoError(error, 'finish sync run')
    },
  }
}
