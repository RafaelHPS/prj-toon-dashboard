import { z } from 'zod'

const DATA_DRAGON_BASE_URL = 'https://ddragon.leagueoflegends.com'
const FALLBACK_VERSION = '15.23.1'

const versionsSchema = z.array(z.string()).min(1)
/** Latest game version, used to build image URLs (falls back to a known version offline). */
export async function fetchLatestVersion(): Promise<string> {
  const response = await fetch(`${DATA_DRAGON_BASE_URL}/api/versions.json`)
  if (!response.ok) return FALLBACK_VERSION
  const versions = versionsSchema.parse(await response.json())
  return versions[0] ?? FALLBACK_VERSION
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
