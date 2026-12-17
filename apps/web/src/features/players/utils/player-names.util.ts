import type { Player } from '@/features/players/types'

const UNKNOWN_PLAYER = 'Amigo removido'

export function getPlayerName(playersById: ReadonlyMap<string, Player>, playerId: string): string {
  return playersById.get(playerId)?.gameName ?? UNKNOWN_PLAYER
}

/** ["Kaizen", "Marésia", "Lumi"] → "Kaizen, Marésia e Lumi" */
export function joinNames(names: readonly string[]): string {
  if (names.length <= 1) return names.join('')
  return `${names.slice(0, -1).join(', ')} e ${names.at(-1) ?? ''}`
}

/** Names of a set of player ids, joined for reading. */
export function getFormationName(
  playersById: ReadonlyMap<string, Player>,
  playerIds: readonly string[],
): string {
  return joinNames(playerIds.map((playerId) => getPlayerName(playersById, playerId)))
}
