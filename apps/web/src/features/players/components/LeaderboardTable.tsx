import { Link } from 'react-router'

import { ChampionIcon } from '@/components/ui/ChampionIcon'
import { FormStreak } from '@/components/ui/FormStreak'
import { ProfileAvatar } from '@/components/ui/ProfileAvatar'
import { ScrollArea } from '@/components/ui/ScrollArea'
import { WinRateBar } from '@/components/ui/WinRateBar'
import { getPlayerPath } from '@/constants/routes.constants'
import { cx } from '@/utils/class-names.util'
import { formatDecimal, formatInteger, formatPercent } from '@/utils/format.util'

import styles from './LeaderboardTable.module.css'

import type { LeaderboardEntry } from '@/features/players/utils/leaderboard.util'

interface LeaderboardTableProps {
  entries: readonly LeaderboardEntry[]
  caption: string
}

/** Group ranking: games, win rate, KDA, damage, most played champion and last five results. */
export function LeaderboardTable({ entries, caption }: LeaderboardTableProps): React.JSX.Element {
  return (
    <ScrollArea label="Ranking do grupo">
      <table className="data-table" style={{ minWidth: 960 }}>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            <th scope="col" style={{ width: 40 }}>
              #
            </th>
            <th scope="col">Invocador</th>
            <th scope="col" className="align-end">
              Partidas
            </th>
            <th scope="col">Taxa de vitória</th>
            <th scope="col" className="align-end">
              KDA
            </th>
            <th scope="col" className="align-end">
              Dano/min
            </th>
            <th scope="col">Mais jogado</th>
            <th scope="col">Últimas 5</th>
          </tr>
        </thead>
        <tbody>
          {/* Ranked friends always come first, so the index is their position. */}
          {entries.map((entry, index) => (
            <LeaderboardRow
              key={entry.player.id}
              entry={entry}
              position={entry.isRanked ? index + 1 : undefined}
            />
          ))}
        </tbody>
      </table>
    </ScrollArea>
  )
}

interface LeaderboardRowProps {
  entry: LeaderboardEntry
  /** Undefined when the friend is below the minimum of games. */
  position: number | undefined
}

function LeaderboardRow({ entry, position }: LeaderboardRowProps): React.JSX.Element {
  const { player, stats, mostPlayed, recentForm } = entry
  return (
    <tr>
      <td className={cx('display num', position === 1 ? styles.firstPlace : styles.position)}>
        {position ?? (
          <>
            <span aria-hidden="true">—</span>
            <span className="sr-only">fora do ranking, poucas partidas</span>
          </>
        )}
      </td>
      <td>
        <div className="cell">
          <ProfileAvatar gameName={player.gameName} profileIconId={player.profileIconId} />
          <div>
            <Link className="player-link" to={getPlayerPath(player)}>
              {player.gameName}
            </Link>
            <span className="subtle">#{player.tagLine}</span>
            {player.summonerLevel !== null && (
              <div className="subtle caption">Nível {player.summonerLevel}</div>
            )}
          </div>
        </div>
      </td>
      <td className="num align-end strong">{stats.games}</td>
      <td>
        <div className="cell">
          <WinRateBar winRate={stats.winRate} width={48} />
          <span className="num strong">{formatPercent(stats.winRate)}</span>
          <span className="subtle num caption">{`${stats.wins}V ${stats.losses}D`}</span>
        </div>
      </td>
      <td className="num align-end">
        <div className="strong">{formatDecimal(stats.kda)}</div>
        <div className="subtle caption">
          {`${formatDecimal(stats.averageKills)} / ${formatDecimal(stats.averageDeaths)} / ${formatDecimal(stats.averageAssists)}`}
        </div>
      </td>
      <td className="num align-end strong">{formatInteger(stats.damagePerMinute)}</td>
      <td>
        {mostPlayed ? (
          <div className="cell">
            <ChampionIcon championName={mostPlayed.championName} />
            <div>
              <div className="strong">{mostPlayed.championName}</div>
              <div className="subtle caption">{`${mostPlayed.games} jogos`}</div>
            </div>
          </div>
        ) : (
          <span className="subtle">—</span>
        )}
      </td>
      <td>
        <FormStreak results={recentForm} />
      </td>
    </tr>
  )
}
