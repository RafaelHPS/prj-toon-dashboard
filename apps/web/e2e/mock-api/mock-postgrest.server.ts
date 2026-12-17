/**
 * Minimal PostgREST stand-in for local demos and E2E tests (`npm run dev:mock`).
 * Supports exactly the filters the web app sends: eq, not.is.null on embeds, the `focus`
 * alias filter, order (pre-sorted), limit and single-object responses.
 */
import { createServer } from 'node:http'

import {
  MOCK_CHAMPION_STATS,
  MOCK_CURRENT_RANKS,
  MOCK_DUO_STATS,
  MOCK_MATCHES,
  MOCK_PLAYERS,
  MOCK_QUEUE_STATS,
  MOCK_RANKED_SNAPSHOTS,
  MOCK_SYNC_RUNS,
} from './mock-data'

import type { MockMatch } from './mock-data'
import type { IncomingMessage, ServerResponse } from 'node:http'

type Row = Record<string, unknown>

const PORT = Number(process.env.MOCK_API_PORT ?? 54321)
const RESERVED_PARAMS = new Set(['select', 'order', 'limit', 'offset'])

const RESOURCES: Record<string, Row[]> = {
  players: MOCK_PLAYERS,
  player_queue_stats: MOCK_QUEUE_STATS,
  player_champion_stats: MOCK_CHAMPION_STATS,
  duo_stats: MOCK_DUO_STATS,
  player_current_ranks: MOCK_CURRENT_RANKS,
  ranked_snapshots: MOCK_RANKED_SNAPSHOTS,
  sync_runs: MOCK_SYNC_RUNS,
  matches: MOCK_MATCHES,
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'apikey, authorization, accept, accept-profile, content-type, prefer, x-client-info',
  'Access-Control-Allow-Methods': 'GET, OPTIONS',
}

function filterMatches(matches: MockMatch[], params: URLSearchParams): Row[] {
  const focusPlayerId = params.get('focus.player_id')?.replace(/^eq\./, '')
  const riotMatchId = params.get('riot_match_id')?.replace(/^eq\./, '')
  const onlyFriends = params.get('match_participants.player_id') === 'not.is.null'

  return matches
    .filter((match) => !riotMatchId || match.riot_match_id === riotMatchId)
    .filter(
      (match) =>
        !focusPlayerId || match.match_participants.some((p) => p.player_id === focusPlayerId),
    )
    .map((match) => ({
      ...match,
      match_participants: onlyFriends
        ? match.match_participants.filter((participant) => participant.player_id !== null)
        : match.match_participants,
    }))
}

function filterRows(rows: Row[], params: URLSearchParams): Row[] {
  return rows.filter((row) =>
    [...params].every(([key, value]) => {
      if (RESERVED_PARAMS.has(key) || key.includes('.')) return true
      if (value === 'not.is.null') return row[key] !== null && row[key] !== undefined
      if (value.startsWith('eq.')) return String(row[key]) === value.slice(3)
      return true
    }),
  )
}

function handleRequest(request: IncomingMessage, response: ServerResponse): void {
  if (request.method === 'OPTIONS') {
    response.writeHead(204, CORS_HEADERS).end()
    return
  }
  const url = new URL(request.url ?? '/', `http://localhost:${PORT}`)
  const resource = url.pathname.replace(/^\/rest\/v1\//, '')
  const rows = RESOURCES[resource]
  if (!rows) {
    response
      .writeHead(404, { ...CORS_HEADERS, 'Content-Type': 'application/json' })
      .end('{"message":"not found"}')
    return
  }

  const filtered =
    resource === 'matches'
      ? filterMatches(MOCK_MATCHES, url.searchParams)
      : filterRows(rows, url.searchParams)
  const limit = Number(url.searchParams.get('limit') ?? filtered.length)
  const limited = filtered.slice(0, limit)
  const wantsObject = (request.headers.accept ?? '').includes('vnd.pgrst.object')
  const body = wantsObject ? (limited[0] ?? null) : limited

  response
    .writeHead(200, { ...CORS_HEADERS, 'Content-Type': 'application/json' })
    .end(JSON.stringify(body))
}

createServer(handleRequest).listen(PORT, () => {
  process.stdout.write(`Mock PostgREST listening on http://localhost:${PORT}/rest/v1\n`)
})
