import { Link } from 'react-router'

import { ChampionIcon } from '@/components/ui/ChampionIcon'
import { ItemIcons } from '@/components/ui/ItemIcons'
import { ResultBadge } from '@/components/ui/ResultBadge'
import { ScrollArea } from '@/components/ui/ScrollArea'
import { getPositionLabel } from '@/constants/positions.constants'
import { getPlayerPath } from '@/constants/routes.constants'
import { formatKdaLine } from '@/features/matches/utils/match-insights.util'
import { cx } from '@/utils/class-names.util'
import { formatCompactNumber, formatDecimal, formatKda } from '@/utils/format.util'

import styles from './TeamScoreboard.module.css'

import type { MatchParticipant } from '@/features/matches/types'
import type { TeamSummary } from '@/features/matches/utils/team-summary.util'
import type { Player } from '@/features/players/types'

interface TeamScoreboardProps {
  team: TeamSummary
  durationSeconds: number
  maxDamage: number
  playersById: ReadonlyMap<string, Player>
}

/** One team's scoreboard; friends are highlighted by row tint + "Amigo" tag + gold name. */
export function TeamScoreboard({
  team,
  durationSeconds,
  maxDamage,
  playersById,
}: TeamScoreboardProps): React.JSX.Element {
  return (
    <section
      aria-label={`${team.name}, ${team.isWin ? 'vitória' : 'derrota'}`}
      className={cx('card', styles.card)}
    >
      <div className={styles.header}>
        <h2 className="card-title" style={{ color: team.accentColor }}>
          {team.name}
        </h2>
        <ResultBadge isWin={team.isWin} />
        <span className={cx('muted num', styles.summary)}>
          {`${team.kills} / ${team.deaths} / ${team.assists} · ${formatCompactNumber(team.goldEarned)} de ouro${team.friendCount > 0 ? ` · ${team.friendCount} ${team.friendCount === 1 ? 'amigo' : 'amigos'}` : ''}`}
        </span>
      </div>
      <ScrollArea label={`Placar do ${team.name}`}>
        <table className="data-table" style={{ minWidth: 1040 }}>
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
              <th scope="col" className="align-end">
                Visão
              </th>
              <th scope="col">Itens</th>
            </tr>
          </thead>
          <tbody>
            {team.participants.map((participant) => (
              <ScoreboardRow
                key={participant.puuid}
                participant={participant}
                friend={participant.playerId ? playersById.get(participant.playerId) : undefined}
                minutes={durationSeconds / 60}
                damageShare={maxDamage === 0 ? 0 : participant.damageToChampions / maxDamage}
                barColor={team.barColor}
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
  minutes: number
  damageShare: number
  barColor: string
}

function ScoreboardRow({
  participant,
  friend,
  minutes,
  damageShare,
  barColor,
}: ScoreboardRowProps): React.JSX.Element {
  const name = friend?.gameName ?? participant.riotIdGameName ?? 'Invocador'
  return (
    <tr className={cx(friend && styles.friendRow)}>
      <td>
        <div className={styles.cell}>
          <ChampionIcon
            championName={participant.championName}
            size={36}
            level={participant.championLevel}
          />
          <div>
            <div className={styles.strong}>{participant.championName}</div>
            <div className={cx('subtle', styles.caption)}>
              {getPositionLabel(participant.teamPosition)}
            </div>
          </div>
        </div>
      </td>
      <td>
        <div className={styles.cell}>
          {friend ? (
            <Link className={cx('player-link', styles.friendName)} to={getPlayerPath(friend)}>
              {name}
            </Link>
          ) : (
            <span className={styles.medium}>{name}</span>
          )}
          {friend && <span className={styles.tag}>Amigo</span>}
        </div>
      </td>
      <td className="num align-end">
        <div className={styles.strong}>{formatKdaLine(participant)}</div>
        <div
          className={cx('subtle', styles.caption)}
        >{`${formatKda((participant.kills + participant.assists) / Math.max(participant.deaths, 1))} KDA`}</div>
      </td>
      <td className="num align-end">
        <div>{participant.creepScore}</div>
        <div
          className={cx('subtle', styles.caption)}
        >{`${formatDecimal(minutes === 0 ? 0 : participant.creepScore / minutes)}/min`}</div>
      </td>
      <td className="num align-end">{formatCompactNumber(participant.goldEarned)}</td>
      <td>
        <div className={styles.cell}>
          <span className={styles.damageTrack} aria-hidden="true">
            <span style={{ width: `${Math.round(damageShare * 100)}%`, background: barColor }} />
          </span>
          <span className="num">{participant.damageToChampions.toLocaleString('pt-BR')}</span>
        </div>
      </td>
      <td className="num align-end">{participant.visionScore}</td>
      <td>
        <ItemIcons itemIds={participant.itemIds} />
      </td>
    </tr>
  )
}
