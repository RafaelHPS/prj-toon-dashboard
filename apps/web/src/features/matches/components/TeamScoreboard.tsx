import { Link } from 'react-router'

import { ChampionIcon } from '@/components/ui/ChampionIcon'
import { ItemIcons } from '@/components/ui/ItemIcons'
import { ResultBadge } from '@/components/ui/ResultBadge'
import { ScrollArea } from '@/components/ui/ScrollArea'
import { getPlayerPath } from '@/constants/routes.constants'
import { AugmentIcons } from '@/features/augments/components/AugmentIcons'
import { formatKdaLine, getGameKda } from '@/features/matches/utils/group-games.util'
import { cx } from '@/utils/class-names.util'
import { formatCompactNumber, formatDecimal, formatInteger } from '@/utils/format.util'

import styles from './TeamScoreboard.module.css'

import type { Augment } from '@/features/augments/types'
import type { MatchParticipant } from '@/features/matches/types'
import type { TeamSummary } from '@/features/matches/utils/team-summary.util'
import type { Player } from '@/features/players/types'

interface TeamScoreboardProps {
  team: TeamSummary
  maxDamage: number
  playersById: ReadonlyMap<string, Player>
  augmentsById: ReadonlyMap<number, Augment>
  /** Only ARAM: Mayhem has augments; the column is hidden for the other queues. */
  showAugments: boolean
}

/** One team's scoreboard; friends are highlighted by row tint + "Amigo" tag + gold name. */
export function TeamScoreboard({
  team,
  maxDamage,
  playersById,
  augmentsById,
  showAugments,
}: TeamScoreboardProps): React.JSX.Element {
  return (
    <section
      aria-label={`${team.name}, ${team.isWin ? 'vitória' : 'derrota'}`}
      className={cx('card', styles.card)}
    >
      <div className={styles.header}>
        <h2 className="card-title display" style={{ color: team.accentColor }}>
          {team.name}
        </h2>
        <ResultBadge isWin={team.isWin} />
        <span className={cx('muted num', styles.summary)}>
          {`${team.kills} / ${team.deaths} / ${team.assists} · ${formatCompactNumber(team.goldEarned)} de ouro${team.friendCount > 0 ? ` · ${team.friendCount} ${team.friendCount === 1 ? 'amigo' : 'amigos'}` : ''}`}
        </span>
      </div>
      <ScrollArea label={`Placar do ${team.name}`}>
        <table className="data-table" style={{ minWidth: 1100 }}>
          <thead>
            <tr>
              <th scope="col">Campeão</th>
              <th scope="col">Invocador</th>
              <th scope="col" className="align-end">
                KDA
              </th>
              <th scope="col" className="align-end">
                CS
              </th>
              <th scope="col" className="align-end">
                Ouro
              </th>
              <th scope="col">Dano a campeões</th>
              {showAugments && <th scope="col">Aumentos</th>}
              <th scope="col">Itens</th>
            </tr>
          </thead>
          <tbody>
            {team.participants.map((participant) => (
              <ScoreboardRow
                key={participant.puuid}
                participant={participant}
                friend={participant.playerId ? playersById.get(participant.playerId) : undefined}
                damageShare={maxDamage === 0 ? 0 : participant.damageToChampions / maxDamage}
                barColor={team.barColor}
                augmentsById={augmentsById}
                showAugments={showAugments}
              />
            ))}
          </tbody>
        </table>
      </ScrollArea>
    </section>
  )
}

interface ScoreboardRowProps {
  participant: MatchParticipant
  friend: Player | undefined
  damageShare: number
  barColor: string
  augmentsById: ReadonlyMap<number, Augment>
  showAugments: boolean
}

function ScoreboardRow({
  participant,
  friend,
  damageShare,
  barColor,
  augmentsById,
  showAugments,
}: ScoreboardRowProps): React.JSX.Element {
  const gameName = friend?.gameName ?? participant.riotIdGameName ?? 'Invocador'
  const tagLine = friend?.tagLine ?? participant.riotIdTagLine
  const riotId = tagLine ? `${gameName}#${tagLine}` : gameName

  return (
    <tr className={cx(friend && styles.friendRow)}>
      <td>
        <div className="cell">
          <ChampionIcon
            championName={participant.championName}
            size={32}
            level={participant.championLevel}
          />
          <span className="strong">{participant.championName}</span>
        </div>
      </td>
      <td>
        <div className="cell">
          {friend ? (
            <Link className={cx('player-link', styles.friendName)} to={getPlayerPath(friend)}>
              {riotId}
            </Link>
          ) : (
            <span>{riotId}</span>
          )}
          {friend && <span className={styles.tag}>Amigo</span>}
        </div>
      </td>
      <td className="num align-end">
        <div className="strong">{formatKdaLine(participant)}</div>
        <div className="subtle caption">{`${formatDecimal(getGameKda(participant))} KDA`}</div>
      </td>
      <td className="num align-end">{participant.creepScore}</td>
      <td className="num align-end">{formatCompactNumber(participant.goldEarned)}</td>
      <td>
        <div className="cell">
          <span className={styles.damageTrack} aria-hidden="true">
            <span style={{ width: `${Math.round(damageShare * 100)}%`, background: barColor }} />
          </span>
          <span className="num">{formatInteger(participant.damageToChampions)}</span>
        </div>
      </td>
      {showAugments && (
        <td>
          <AugmentIcons augmentIds={participant.augmentIds} augmentsById={augmentsById} />
        </td>
      )}
      <td>
        <ItemIcons itemIds={participant.itemIds} />
      </td>
    </tr>
  )
}
