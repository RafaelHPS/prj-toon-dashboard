import { ButtonLink } from '@/components/ui/ButtonLink'
import { ChampionIcon } from '@/components/ui/ChampionIcon'
import { FormationBadge } from '@/components/ui/FormationBadge'
import { ResultBadge } from '@/components/ui/ResultBadge'
import { getMatchPath } from '@/constants/routes.constants'
import { formatKdaLine } from '@/features/matches/utils/group-games.util'
import { getPlayerName } from '@/features/players/utils/player-names.util'
import { cx } from '@/utils/class-names.util'
import { formatMatchWhen } from '@/utils/format.util'

import styles from './GroupMatchCard.module.css'

import type { GroupGame } from '@/features/matches/types'
import type { Player } from '@/features/players/types'

interface GroupMatchCardProps {
  game: GroupGame
  playersById: ReadonlyMap<string, Player>
}

/** Recent group match: result, formation, when, and each friend's champion + KDA. */
export function GroupMatchCard({ game, playersById }: GroupMatchCardProps): React.JSX.Element {
  const when = formatMatchWhen(game.gameStartAt)
  return (
    <article className={cx('card', styles.card)}>
      <div className={styles.meta}>
        <ResultBadge isWin={game.isWin} />
        <FormationBadge size={game.members.length} />
        <span className="subtle num caption">{when}</span>
      </div>
      <ul className={styles.friends} aria-label="Amigos na partida">
        {game.members.map((member) => (
          <li key={member.playerId} className={styles.friend}>
            <ChampionIcon championName={member.championName} size={40} />
            <div>
              <div className="strong">{getPlayerName(playersById, member.playerId)}</div>
              <div className="subtle num caption">
                {member.championName} · <span className={styles.kda}>{formatKdaLine(member)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <ButtonLink
        to={getMatchPath(game.riotMatchId)}
        className={styles.action}
        aria-label={`Ver partida de ${when}`}
      >
        Ver partida
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </ButtonLink>
    </article>
  )
}
