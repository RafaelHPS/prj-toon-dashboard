import { z } from 'zod'

const DATA_DRAGON_BASE_URL = 'https://ddragon.leagueoflegends.com'
const FALLBACK_VERSION = '15.23.1'

const versionsSchema = z.array(z.string()).min(1)
const summonerSpellsSchema = z.object({
  data: z.record(z.string(), z.object({ id: z.string(), key: z.string(), name: z.string() })),
})

export interface SummonerSpellAsset {
  imageId: string
  name: string
}

/** Latest game version, used to build image URLs (falls back to a known version offline). */
export async function fetchLatestVersion(): Promise<string> {
  const response = await fetch(`${DATA_DRAGON_BASE_URL}/api/versions.json`)
  if (!response.ok) return FALLBACK_VERSION
  const versions = versionsSchema.parse(await response.json())
  return versions[0] ?? FALLBACK_VERSION
}

/** Maps numeric summoner spell ids (stored in the DB) to their Data Dragon image ids. */
export async function fetchSummonerSpells(
  version: string,
): Promise<ReadonlyMap<number, SummonerSpellAsset>> {
  const response = await fetch(`${DATA_DRAGON_BASE_URL}/cdn/${version}/data/pt_BR/summoner.json`)
  if (!response.ok) return new Map()
  const { data } = summonerSpellsSchema.parse(await response.json())
  return new Map(
    Object.values(data).map((spell) => [
      Number(spell.key),
      { imageId: spell.id, name: spell.name },
    ]),
  )
}

export function getChampionIconUrl(version: string, championName: string): string {
  return `${DATA_DRAGON_BASE_URL}/cdn/${version}/img/champion/${encodeURIComponent(championName)}.png`
}

export function getItemIconUrl(version: string, itemId: number): string {
  return `${DATA_DRAGON_BASE_URL}/cdn/${version}/img/item/${itemId}.png`
}

export function getProfileIconUrl(version: string, profileIconId: number): string {
  return `${DATA_DRAGON_BASE_URL}/cdn/${version}/img/profileicon/${profileIconId}.png`
}

export function getSummonerSpellIconUrl(version: string, imageId: string): string {
  return `${DATA_DRAGON_BASE_URL}/cdn/${version}/img/spell/${encodeURIComponent(imageId)}.png`
}
