import { ButtonLink } from '@/components/ui/ButtonLink'
import { ProfileAvatar } from '@/components/ui/ProfileAvatar'
import { getPlayerName } from '@/features/players/utils/player-names.util'
import { formatPercent } from '@/utils/format.util'

import styles from './PartnersCard.module.css'

import type { Partner } from '@/features/formations/utils/formations.util'
import type { Player } from '@/features/players/types'

interface PartnersCardProps {
  playerName: string
  partners: readonly Partner[]
  playersById: ReadonlyMap<string, Player>
  formationsPath: string
}

/** "Com quem o X mais vence": every duo of the player, best win rate first. */
export function PartnersCard({
  playerName,
  partners,
  playersById,
  formationsPath,
}: PartnersCardProps): React.JSX.Element {
  return (
    <section aria-labelledby="h-partners" className="card">
      <div className="card-header">
        <h2 id="h-partners" className="card-title display">
          {`Com quem o ${playerName} mais vence`}
        </h2>
      </div>
      <div className="card-body">
        {partners.length === 0 ? (
          <p className="muted">Ainda não jogou com outros amigos neste período.</p>
        ) : (
          <ul className={styles.list}>
            {partners.map(({ partnerId, formation, hasEnoughGames }) => {
              const partner = playersById.get(partnerId)
              const name = getPlayerName(playersById, partnerId)
              return (
                <li key={partnerId} className={styles.row}>
                  <span className="cell strong">
                    <ProfileAvatar
                      gameName={name}
                      profileIconId={partner?.profileIconId ?? null}
                      size={28}
                    />
                    {name}
                  </span>
                  <span className="num">
                    <span className={hasEnoughGames ? 'win-text strong' : 'muted'}>
                      {formatPercent(formation.winRate)}
                    </span>
                    <span className="subtle">{` · ${formation.games} jogos`}</span>
                  </span>
                </li>
              )
            })}
          </ul>
        )}
        <ButtonLink to={formationsPath} className={styles.action}>
          Ver trios, quartetos e quinteto
        </ButtonLink>
      </div>
    </section>
  )
}
