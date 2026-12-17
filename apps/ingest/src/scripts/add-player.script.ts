/**
 * Adds a friend to the tracked group, resolving their PUUID through the Riot API.
 * Usage: npm run players:add -- "GameName#TAG" [platform]
 */
import { parseRiotId } from '@toon/shared'

import { composeDependencies } from '@ingest/composition'

const DEFAULT_PLATFORM = 'br1'

async function addPlayer(): Promise<void> {
  const [riotIdInput, platform = DEFAULT_PLATFORM] = process.argv.slice(2)
  if (!riotIdInput) throw new Error('Usage: npm run players:add -- "GameName#TAG" [platform]')

  const riotId = parseRiotId(riotIdInput)
  const { deps } = composeDependencies()
  const account = await deps.riotApi.getAccountByRiotId(platform, riotId)
  const playerId = await deps.playersRepository.insert({
    gameName: account.gameName ?? riotId.gameName,
    tagLine: account.tagLine ?? riotId.tagLine,
    platform,
    puuid: account.puuid,
  })
  deps.logger.info({ playerId, platform }, 'player added — run `npm run ingest` to load matches')
}

addPlayer().catch((error: unknown) => {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`)
  process.exitCode = 1
})
