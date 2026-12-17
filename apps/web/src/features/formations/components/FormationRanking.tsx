import { useState } from 'react'

import { PlayerInitials } from '@/components/ui/PlayerInitials'
import { SegmentedControl } from '@/components/ui/SegmentedControl'
import { WinRateBar } from '@/components/ui/WinRateBar'
import { MIN_FORMATION_GAMES, rankFormations } from '@/features/formations/utils/formations.util'
import { getPlayerName, joinNames } from '@/features/players/utils/player-names.util'
import { cx } from '@/utils/class-names.util'
import { formatPercent } from '@/utils/format.util'

import styles from './FormationRanking.module.css'

import type { Formation, FormationSize } from '@/features/formations/types'
import type { Player } from '@/features/players/types'

const SIZE_OPTIONS = [
  { value: '2', label: 'Duplas' },
  { value: '3', label: 'Trios' },
  { value: '4', label: 'Quartetos' },
  { value: '5', label: 'Quinteto' },
] as const

type SizeOption = (typeof SIZE_OPTIONS)[number]['value']

const PODIUM_SIZE = 3

interface FormationRankingProps {
  formations: readonly Formation[]
  playersById: ReadonlyMap<string, Player>
}

/** "Formações que mais vencem": podium + list, one tab per formation size. */
export function FormationRanking({
  formations,
  playersById,
}: FormationRankingProps): React.JSX.Element {
  const [sizeOption, setSizeOption] = useState<SizeOption>('2')
  const size: FormationSize = Number(sizeOption) as FormationSize
  const { ranked, excludedCount } = rankFormations(formations, size)
  const podium = ranked.slice(0, PODIUM_SIZE)
  const rest = ranked.slice(PODIUM_SIZE)
  const namesOf = (formation: Formation): string[] =>
    formation.playerIds.map((id) => getPlayerName(playersById, id))

  return (
    <section aria-labelledby="h-formations" className="card">
      <div className="card-header">
        <div>
          <h2 id="h-formations" className="section-title display">
            Formações que mais vencem
          </h2>
          <p className="card-subtitle">
            Partidas em que todos estavam no mesmo time. Outros amigos podiam estar junto.
          </p>
        </div>
        <SegmentedControl
          label="Tamanho da formação"
          options={SIZE_OPTIONS}
          value={sizeOption}
          onChange={setSizeOption}
        />
      </div>
      <div className="card-body" aria-live="polite">
        {ranked.length === 0 ? (
          <p className="muted">{`Nenhuma formação com ${MIN_FORMATION_GAMES[size]} ou mais jogos juntos neste período.`}</p>
        ) : (
          <>
            <ol className={styles.podium}>
              {podium.map((formation, index) => (
                <li key={formation.playerIds.join('|')} className={styles.podiumCard}>
                  <div className={styles.podiumTop}>
                    <span
                      className={cx('display', index === 0 ? 'gold-text' : 'muted')}
                    >{`${index + 1}º`}</span>
                    <PlayerInitials names={namesOf(formation)} />
                  </div>
                  <p className="strong">{joinNames(namesOf(formation))}</p>
                  <p>
                    <span className={cx('display num', styles.bigRate)}>
                      {formatPercent(formation.winRate)}
                    </span>
                    <span className="muted"> de vitórias</span>
                  </p>
                  <WinRateBar winRate={formation.winRate} width="100%" split />
                  <p className="subtle num caption">{`${formation.games} jogos juntos · ${formation.wins}V ${formation.losses}D`}</p>
                </li>
              ))}
            </ol>
            {rest.length > 0 && (
              <ol className={styles.list} start={PODIUM_SIZE + 1}>
                {rest.map((formation, index) => (
                  <li key={formation.playerIds.join('|')} className={styles.listRow}>
                    <span className="muted num">{index + PODIUM_SIZE + 1}</span>
                    <span className="cell">
                      <PlayerInitials names={namesOf(formation)} />
                      <span className="strong">{joinNames(namesOf(formation))}</span>
                    </span>
                    <WinRateBar winRate={formation.winRate} width={80} />
                    <span className="subtle num caption">{`${formation.wins}V ${formation.losses}D`}</span>
                    <span className="num">
                      <span className="strong">{formatPercent(formation.winRate)}</span>
                      <span className="subtle">{` · ${formation.games}`}</span>
                    </span>
                  </li>
                ))}
              </ol>
            )}
          </>
        )}
        <p className="subtle caption" style={{ marginTop: 'var(--space-3)' }}>
          {`Mínimo de ${MIN_FORMATION_GAMES[size]} jogos juntos.${excludedCount > 0 ? ` ${excludedCount} ${excludedCount === 1 ? 'formação ficou' : 'formações ficaram'} de fora por ter poucos jogos ou estar abaixo do top 10.` : ''}`}
        </p>
      </div>
    </section>
  )
}
