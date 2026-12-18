/**
 * Minimal PostgREST stand-in for local demos and E2E tests (`npm run dev:mock`).
 * Supports exactly what the web app sends: eq, gte, not.is.null, order (data is pre-sorted
 * newest first), offset/limit pagination and single-object responses.
 */
import { createServer } from 'node:http'

import {
  MOCK_AUGMENTS,
  MOCK_FRIEND_PARTICIPATIONS,
  MOCK_MATCHES,
  MOCK_PLAYERS,
  MOCK_SYNC_RUNS,
} from './mock-data'

import type { MockMatch } from './mock-data'
import type { IncomingMessage, ServerResponse } from 'node:http'

type Row = Record<string, unknown>

const PORT = Number(process.env.MOCK_API_PORT ?? 54321)
const RESERVED_PARAMS = new Set(['select', 'order', 'limit', 'offset'])

const RESOURCES: Record<string, Row[]> = {
  players: MOCK_PLAYERS,
  augments: MOCK_AUGMENTS,
  friend_participations: MOCK_FRIEND_PARTICIPATIONS,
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
  const riotMatchId = params.get('riot_match_id')?.replace(/^eq\./, '')
  return matches.filter((match) => !riotMatchId || match.riot_match_id === riotMatchId)
}

function filterRows(rows: Row[], params: URLSearchParams): Row[] {
  return rows.filter((row) =>
    [...params].every(([key, value]) => {
      if (RESERVED_PARAMS.has(key) || key.includes('.')) return true
      if (value === 'not.is.null') return row[key] !== null && row[key] !== undefined
      if (value.startsWith('eq.')) return String(row[key]) === value.slice(3)
      if (value.startsWith('gte.')) return String(row[key]) >= value.slice(4)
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
  const offset = Number(url.searchParams.get('offset') ?? 0)
  const limit = Number(url.searchParams.get('limit') ?? filtered.length)
  const limited = filtered.slice(offset, offset + limit)
  const wantsObject = (request.headers.accept ?? '').includes('vnd.pgrst.object')
  const body = wantsObject ? (limited[0] ?? null) : limited

  response
    .writeHead(200, { ...CORS_HEADERS, 'Content-Type': 'application/json' })
    .end(JSON.stringify(body))
}

createServer(handleRequest).listen(PORT, () => {
  process.stdout.write(`Mock PostgREST listening on http://localhost:${PORT}/rest/v1\n`)
})
