import { useParams } from 'react-router'

import { Breadcrumbs } from '@/components/shared/Breadcrumbs'
import { StatsFilters } from '@/components/shared/StatsFilters'
import { QueryState } from '@/components/ui/QueryState'
import { StatTile } from '@/components/ui/StatTile'
import { ROUTES, withStatsFilters } from '@/constants/routes.constants'
import { AugmentRarityCard } from '@/features/augments/components/AugmentRarityCard'
import { PlayerChampionsTable } from '@/features/champions/components/PlayerChampionsTable'
import { PartnersCard } from '@/features/formations/components/PartnersCard'
import { MIN_PARTNER_GAMES } from '@/features/formations/utils/formations.util'
import { MatchHistory } from '@/features/matches/components/MatchHistory'
import { PlayerHeader } from '@/features/players/components/PlayerHeader'
import { WeeklyResultsChart } from '@/features/players/components/WeeklyResultsChart'
import { usePlayerProfile } from '@/features/players/hooks/usePlayerProfile'
import { getPlayerName } from '@/features/players/utils/player-names.util'
import { usePeriod } from '@/hooks/usePeriod'
import { useQueueFilter } from '@/hooks/useQueueFilter'
import NotFoundPage from '@/pages/NotFoundPage'
import { formatDecimal, formatInteger, formatPercent } from '@/utils/format.util'

import type { PlayerProfile } from '@/features/players/hooks/usePlayerProfile'

export default function PlayerPage(): React.JSX.Element {
  const { riotIdSlug } = useParams()
  const [period, setPeriod] = usePeriod()
  const [queue, setQueue] = useQueueFilter()
  const profile = usePlayerProfile(riotIdSlug, period, queue)
  const { player } = profile

  if (!profile.isLoading && !profile.error && !player) return <NotFoundPage />

  return (
    <QueryState
      isLoading={profile.isLoading}
      error={profile.error}
      loadingMessage="Carregando perfil…"
    >
      {player && (
        <>
          <Breadcrumbs
            items={[
              { label: 'Grupo', to: withStatsFilters(ROUTES.home, period, queue) },
              { label: `${player.gameName}#${player.tagLine}` },
            ]}
          />
          <section
            aria-labelledby="h-player"
            className="page-hero"
            style={{ alignItems: 'center' }}
          >
            <PlayerHeader
              player={player}
              rankPosition={profile.rankPosition}
              lastPlayedAt={profile.participations[0]?.gameStartAt}
            />
            <StatsFilters
              period={period}
              onPeriodChange={setPeriod}
              queue={queue}
              onQueueChange={setQueue}
            />
          </section>

          <ProfileTiles profile={profile} />

          <div className="columns">
            <div className="column-main">
              <WeeklyResultsChart weeks={profile.weeklyResults} />
              {profile.augmentSummary.knownPicks + profile.augmentSummary.unknownPicks > 0 && (
                <AugmentRarityCard summary={profile.augmentSummary} />
              )}
            </div>
            <div className="column-side">
              <PlayerChampionsTable champions={profile.champions} />
              <PartnersCard
                playerName={player.gameName}
                partners={profile.partners}
                playersById={profile.playersById}
                formationsPath={withStatsFilters(ROUTES.formations, period, queue)}
              />
            </div>
          </div>

          <MatchHistory
            participations={profile.participations}
            playersById={profile.playersById}
            augmentsById={profile.augmentsById}
          />
        </>
      )}
    </QueryState>
  )
}

function ProfileTiles({ profile }: { profile: PlayerProfile }): React.JSX.Element {
  const { stats, damageRanking, partners, playersById } = profile
  const bestPartner = partners.find((partner) => partner.hasEnoughGames)
  const leader = damageRanking?.leader

  return (
    <section aria-label="Resumo do jogador" className="tile-grid">
      <StatTile
        label="Taxa de vitória"
        value={formatPercent(stats.winRate)}
        valueColor="var(--color-gold)"
        hint={`${stats.wins}V ${stats.losses}D · ${stats.games} partidas`}
      />
      <StatTile
        label="KDA"
        value={formatDecimal(stats.kda)}
        hint={`${formatDecimal(stats.averageKills)} / ${formatDecimal(stats.averageDeaths)} / ${formatDecimal(stats.averageAssists)} por partida`}
      />
      <StatTile
        label="Dano por minuto"
        value={formatInteger(stats.damagePerMinute)}
        hint={
          damageRanking
            ? `${damageRanking.position}º do grupo${leader ? ` · ${damageRanking.position === 1 ? 'depois' : 'líder'}: ${leader.player.gameName} ${formatInteger(leader.stats.damagePerMinute)}` : ''}`
            : 'Sem partidas no período'
        }
      />
      <StatTile
        label="Melhor parceiro"
        value={bestPartner ? formatPercent(bestPartner.formation.winRate) : '—'}
        hint={
          bestPartner
            ? `com ${getPlayerName(playersById, bestPartner.partnerId)} · ${bestPartner.formation.games} jogos juntos`
            : `nenhum amigo com ${MIN_PARTNER_GAMES}+ jogos juntos`
        }
      />
    </section>
  )
}
