import { Link } from 'react-router'

import { ChampionIcon } from '@/components/ui/ChampionIcon'
import { FormStreak } from '@/components/ui/FormStreak'
import { ProfileAvatar } from '@/components/ui/ProfileAvatar'
import { TierEmblem } from '@/components/ui/TierEmblem'
import { WinRateBar } from '@/components/ui/WinRateBar'
import { ScrollArea } from '@/components/ui/ScrollArea'
import { getPlayerPath } from '@/constants/routes.constants'
import { formatDecimal, formatKda, formatPercent } from '@/utils/format.util'
import { formatRank } from '@/utils/rank.util'
import { cx } from '@/utils/class-names.util'

import styles from './LeaderboardTable.module.css'

import type { RankedQueueType } from '@/features/players/types'
import type { LeaderboardEntry } from '@/features/players/utils/leaderboard.util'

interface LeaderboardTableProps {
  entries: readonly LeaderboardEntry[]
  formByPlayerId: ReadonlyMap<string, boolean[]>
  rankQueue: RankedQueueType
}

/** Group ranking: elo, win rate, KDA, main champion and last five results per friend. */
export function LeaderboardTable({
  entries,
  formByPlayerId,
  rankQueue,
}: LeaderboardTableProps): React.JSX.Element {
  return (
    <ScrollArea label={'Ranking do grupo'}>
      <table className="data-table" style={{ minWidth: 980 }}>
        <caption className="sr-only">Ranking do grupo ordenado por elo</caption>
        <thead>
          <tr>
            <th scope="col" style={{ width: 40 }}>
              #
            </th>
            <th scope="col">Invocador</th>
            <th scope="col">Elo</th>
            <th scope="col" className="align-end">
              PDL
            </th>
            <th scope="col">Taxa de vitória</th>
            <th scope="col" className="align-end">
              KDA
            </th>
            <th scope="col">Campeão principal</th>
            <th scope="col">Últimas 5</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, index) => (
            <LeaderboardRow
              key={entry.player.id}
              entry={entry}
              position={index + 1}
              form={formByPlayerId.get(entry.player.id) ?? []}
              rankQueue={rankQueue}
            />
          ))}
        </tbody>
      </table>
    </ScrollArea>
  )
}

interface LeaderboardRowProps {
  entry: LeaderboardEntry
  position: number
  form: boolean[]
  rankQueue: RankedQueueType
}

function LeaderboardRow({
  entry,
  position,
  form,
  rankQueue,
}: LeaderboardRowProps): React.JSX.Element {
  const { player, stats, mainChampionName } = entry
  const rank = rankQueue === 'RANKED_SOLO_5x5' ? entry.soloRank : entry.flexRank

  return (
    <tr>
      <td className={cx('display num', position === 1 ? styles.firstPlace : styles.position)}>
        {position}
      </td>
      <td>
        <div className={styles.cell}>
          <ProfileAvatar
            gameName={player.gameName}
            profileIconId={player.profileIconId}
            tier={rank?.tier}
          />
          <div>
            <Link className="player-link" to={getPlayerPath(player)}>
              {player.gameName}
            </Link>
            <span className="subtle">#{player.tagLine}</span>
            {player.summonerLevel !== null && (
              <div className={cx('subtle', styles.caption)}>Nível {player.summonerLevel}</div>
            )}
          </div>
        </div>
      </td>
      <td>
        <div className={styles.cell}>
          <TierEmblem tier={rank?.tier} />
          <div>
            <div className={styles.strong}>{rank ? formatRank(rank) : 'Sem elo'}</div>
            <div className={cx('subtle num', styles.caption)}>{stats.games} jogos</div>
          </div>
        </div>
      </td>
      <td className={cx('num align-end', styles.strong)}>
        {rank ? rank.leaguePoints : '—'} <span className="subtle">PDL</span>
      </td>
      <td>
        <div className={styles.cell}>
          <WinRateBar winRate={stats.winRate} />
          <span className={cx('num', styles.strong)}>{formatPercent(stats.winRate)}</span>
          <span
            className={cx('subtle num', styles.caption)}
          >{`${stats.wins}V ${stats.losses}D`}</span>
        </div>
      </td>
      <td className="num align-end">
        <div className={styles.strong}>{formatKda(stats.kda)}</div>
        <div className={cx('subtle', styles.caption)}>
          {`${formatDecimal(stats.averageKills)} / ${formatDecimal(stats.averageDeaths)} / ${formatDecimal(stats.averageAssists)}`}
        </div>
      </td>
      <td>
        {mainChampionName ? (
          <div className={styles.cell}>
            <ChampionIcon championName={mainChampionName} />
            <span className={styles.strong}>{mainChampionName}</span>
          </div>
        ) : (
          <span className="subtle">—</span>
        )}
      </td>
      <td>
        <FormStreak results={form} />
      </td>
    </tr>
  )
}
