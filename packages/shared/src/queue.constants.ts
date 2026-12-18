/**
 * The dashboard only covers ARAM: Mayhem ("ARAM Desordem").
 * Source: https://static.developer.riotgames.com/docs/lol/queues.json (queueId 2400, "ARAM: Mayhem").
 */
export const ARAM_MAYHEM_QUEUE_ID = 2400

export const ARAM_MAYHEM_LABEL = 'ARAM Desordem'

/** Label for any match that is not ARAM: Mayhem (kept out of every statistic). */
export const OTHER_QUEUE_LABEL = 'Outro modo'

/** True when the match counts for the dashboard statistics. */
export function isAramMayhem(queueId: number): boolean {
  return queueId === ARAM_MAYHEM_QUEUE_ID
}

/** Human label shown for a match queue. */
export function getQueueLabel(queueId: number): string {
  return isAramMayhem(queueId) ? ARAM_MAYHEM_LABEL : OTHER_QUEUE_LABEL
}
