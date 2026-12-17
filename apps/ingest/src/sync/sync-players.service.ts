import { toErrorMessage } from '@ingest/sync/sync.types'

import type { PlayerRecord } from '@ingest/supabase/repositories.types'
import type { ResolvedPlayer, SyncDependencies, SyncFailure } from '@ingest/sync/sync.types'

type SyncPlayersDeps = Pick<SyncDependencies, 'riotApi' | 'playersRepository' | 'logger'>

export interface SyncPlayersResult {
  players: ResolvedPlayer[]
  failures: SyncFailure[]
}

/**
 * Makes sure every active player has a PUUID and refreshes their Riot ID (players can rename),
 * profile icon and level. A failure on one player does not stop the others.
 */
export async function syncPlayers(deps: SyncPlayersDeps): Promise<SyncPlayersResult> {
  const activePlayers = await deps.playersRepository.listActive()
  const result: SyncPlayersResult = { players: [], failures: [] }

  for (const player of activePlayers) {
    try {
      result.players.push(await refreshPlayer(deps, player))
    } catch (error) {
      const message = toErrorMessage(error)
      deps.logger.error({ playerId: player.id, err: message }, 'failed to refresh player')
      result.failures.push({ scope: `player:${player.game_name}#${player.tag_line}`, message })
    }
  }
  return result
}

async function refreshPlayer(deps: SyncPlayersDeps, player: PlayerRecord): Promise<ResolvedPlayer> {
  const { riotApi, playersRepository } = deps
  const account = player.puuid
    ? await riotApi.getAccountByPuuid(player.platform, player.puuid)
    : await riotApi.getAccountByRiotId(player.platform, {
        gameName: player.game_name,
        tagLine: player.tag_line,
      })
  const summoner = await riotApi.getSummonerByPuuid(player.platform, account.puuid)

  const gameName = account.gameName ?? player.game_name
  const tagLine = account.tagLine ?? player.tag_line
  await playersRepository.update(player.id, {
    puuid: account.puuid,
    game_name: gameName,
    tag_line: tagLine,
    profile_icon_id: summoner.profileIconId,
    summoner_level: summoner.summonerLevel,
  })
  return { ...player, puuid: account.puuid, game_name: gameName, tag_line: tagLine }
}
