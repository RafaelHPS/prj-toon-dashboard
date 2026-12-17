import { ButtonLink } from '@/components/ui/ButtonLink'
import { ROUTES } from '@/constants/routes.constants'

export default function NotFoundPage(): React.JSX.Element {
  return (
    <section
      aria-labelledby="h-not-found"
      style={{ display: 'flex', flexDirection: 'column', gap: 16, alignItems: 'flex-start' }}
    >
      <p className="label">Erro 404</p>
      <h1 id="h-not-found" className="page-title display">
        Página não encontrada
      </h1>
      <p className="muted">O jogador ou a partida que você procurou não está no grupo.</p>
      <ButtonLink to={ROUTES.home}>Voltar para o grupo</ButtonLink>
    </section>
  )
}
