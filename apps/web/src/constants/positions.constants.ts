const POSITION_LABELS: Record<string, string> = {
  TOP: 'Topo',
  JUNGLE: 'Selva',
  MIDDLE: 'Meio',
  BOTTOM: 'Atirador',
  UTILITY: 'Suporte',
}

/** Riot `teamPosition` → Portuguese role label ('' for ARAM/Arena). */
export function getPositionLabel(teamPosition: string): string {
  return POSITION_LABELS[teamPosition] ?? ''
}
