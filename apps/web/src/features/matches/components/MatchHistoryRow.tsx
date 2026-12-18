import { ButtonLink } from '@/components/ui/ButtonLink'
import { ChampionIcon } from '@/components/ui/ChampionIcon'
import { FormationBadge } from '@/components/ui/FormationBadge'
import { ItemIcons } from '@/components/ui/ItemIcons'
import { PlayerInitials } from '@/components/ui/PlayerInitials'
import { ResultBadge } from '@/components/ui/ResultBadge'
import { getMatchPath } from '@/constants/routes.constants'
import { AugmentIcons } from '@/features/augments/components/AugmentIcons'
import { formatKdaLine, getGameKda } from '@/features/matches/utils/group-games.util'
import { getPlayerName } from '@/features/players/utils/player-names.util'
import { cx } from '@/utils/class-names.util'
import { formatDecimal, formatMatchWhen } from '@/utils/format.util'

import styles from './MatchHistoryRow.module.css'

import type { Augment } from '@/features/augments/types'
import type { FriendParticipation } from '@/features/matches/types'
import type { Player } from '@/features/players/types'

interface MatchHistoryRowProps {
  participation: FriendParticipation
  playersById: ReadonlyMap<string, Player>
  augmentsById: ReadonlyMap<number, Augment>
}

export function MatchHistoryRow({
  participation,
  playersById,
  augmentsById,
}: MatchHistoryRowProps): React.JSX.Element {
  const teammates = participation.teammatePlayerIds.map((id) => getPlayerName(playersById, id))
  const when = formatMatchWhen(participation.gameStartAt)

  return (
    <li className={cx(styles.row, participation.isWin ? styles.winRow : styles.lossRow)}>
      <div className={styles.meta}>
        <ResultBadge isWin={participation.isWin} />
        <span className="subtle num caption">{when}</span>
      </div>
      <div className={cx('cell', styles.champion)}>
        <ChampionIcon championName={participation.championName} size={40} />
        <div>
          <div className="strong">{participation.championName}</div>
          <div className="subtle num caption">{`${participation.creepScore} CS`}</div>
        </div>
      </div>
      <div className={styles.kda}>
        <div className="num strong">{formatKdaLine(participation)}</div>
        <div className="subtle num caption">{`KDA ${formatDecimal(getGameKda(participation))}`}</div>
      </div>
      <div className={styles.build}>
        {participation.augmentIds.length > 0 && (
          <AugmentIcons augmentIds={participation.augmentIds} augmentsById={augmentsById} />
        )}
        <ItemIcons itemIds={participation.itemIds} />
      </div>
      <div className={cx('cell', styles.friends)}>
        <FormationBadge size={teammates.length + 1} />
        {teammates.length > 0 ? (
          <>
            <PlayerInitials names={teammates} />
            <span className="sr-only">{`Com ${teammates.join(', ')}`}</span>
          </>
        ) : (
          <span className="sr-only">Sem amigos do grupo</span>
        )}
      </div>
      <ButtonLink
        to={getMatchPath(participation.riotMatchId, playersById.get(participation.playerId))}
        className={styles.action}
        aria-label={`Ver detalhes da partida de ${when}`}
      >
        Detalhes
      </ButtonLink>
    </li>
  )
}
