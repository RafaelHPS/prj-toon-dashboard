# Toon Dashboard

Dashboard de estatísticas de **Ranqueada Solo/Duo, Ranqueada Flex e ARAM** de um grupo de amigos: ranking do
grupo, perfil de cada jogador, placar de cada partida, formações que mais vencem (da dupla ao quinteto) e
campeões do grupo, com filtro por fila e por período.

Os dados vêm da **API da Riot**, são gravados no **Supabase** por um job agendado no **GitHub Actions**
e o site estático é publicado no **GitHub Pages**. Tudo em **TypeScript** estrito, seguindo o guia
[`boas-praticas-frontend-backend.md`](boas-praticas-frontend-backend.md).

> Projeto pessoal e de portfólio, sem fins lucrativos.

## Arquitetura

```mermaid
flowchart LR
  riot[Riot API<br/>account-v1 · match-v5<br/>summoner-v4]
  gha[GitHub Actions<br/>cron a cada 6 h]
  ingest[apps/ingest<br/>Node + TypeScript]
  db[(Supabase Postgres<br/>tabelas + views + RLS)]
  web[apps/web<br/>React + Vite]
  pages[GitHub Pages]
  ddragon[Data Dragon CDN]

  gha --> ingest
  ingest -- RIOT_API_KEY --> riot
  ingest -- chave secreta · RPC ingest_match --> db
  web -- chave anon · somente SELECT --> db
  web --> ddragon
  web -- build estático --> pages
```

| Decisão                                                           | Por quê                                                                                                                 |
| ----------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Coleta em **GitHub Actions** (não no navegador)                   | A `RIOT_API_KEY` e a chave secreta do Supabase nunca chegam ao bundle. Ficam só em GitHub Secrets.                      |
| Site lê com a chave **anon/publishable**                          | Ela é pública por design. **RLS** libera apenas `SELECT`, e escrita é negada para `anon`, o que os testes comprovam.    |
| `postgrest-js` em vez de `supabase-js` no front                   | O site só lê dados: evitar auth/realtime/storage reduziu o bundle principal de 666 kB para 465 kB.                      |
| Um único read model: a view `friend_participations`               | O front agrega tudo (ranking, formações, campeões, período) em funções puras testadas, com KDA e taxa como soma ÷ soma. |
| RPC `ingest_match` transacional                                   | Partida e participantes entram juntos, então nunca fica uma partida "órfã" que o worker pularia para sempre.            |
| Cursor `last_synced_at` só avança se a execução inteira deu certo | Falhas são refeitas na próxima execução, de forma idempotente (dedupe por `riot_match_id`).                             |
| Rate limiter com janela deslizante dupla                          | Respeita 20 req/1 s **e** 100 req/2 min, além de retry com `Retry-After` em 429/5xx.                                    |

## Escopo e decisões de produto

- **Filas: Ranqueada Solo/Duo (`420`), Ranqueada Flex (`440`) e ARAM (`450`).** A coleta pede ao match-v5
  uma fila por vez (`queue=`), até `max_matches_per_player` partidas **por jogador e por fila**. Os ids vêm da
  [lista oficial de filas](https://static.developer.riotgames.com/docs/lol/queues.json). O site filtra por fila
  (`?fila=todas|aram|solo|flex`). O elo/PDL ainda não é exibido.
- **ARAM Desordem (ARAM: Mayhem, `2400`) não é coletado.** A Riot mantém essas partidas privadas: o match-v5
  não as lista por PUUID e responde `403` ao buscá-las por id. A Riot respondeu
  "Expected behavior. Mayhem matches are private." em
  [developer-relations#1109](https://github.com/RiotGames/developer-relations/issues/1109); veja também
  [#1204](https://github.com/RiotGames/developer-relations/issues/1204). O banco, a view e o site continuam
  aceitando a fila `2400` (com aumentos), caso ela passe a ser liberada.
- **Período**: 7 dias, 30 dias (padrão) ou Temporada, guardado na URL (`?periodo=7d|30d|temporada`).
  "Temporada" é o **ano civil** (desde 1º de janeiro), uma decisão do projeto.
- **Formações**: partidas em que todos os amigos estavam no mesmo time. Os mínimos para entrar no ranking são
  15 jogos (dupla), 8 (trio), 5 (quarteto) e 3 (quinteto). "Melhor parceiro" exige 5 jogos juntos.
- **Aumentos** (só ARAM Desordem): o worker grava os ids de `playerAugment1..6` do match-v5. Esses nomes de
  campo vêm do modo Arena e **ainda não foram confirmados para o ARAM Desordem** numa partida real. Nas outras
  filas a lista fica vazia e o site esconde a parte de aumentos. O catálogo (`augments`:
  nome, raridade Prata/Ouro/Prismático, ícone) **ainda não tem fonte oficial definida**, então a tabela começa
  vazia e o site mostra os aumentos sem raridade até ela ser preenchida.

## Estrutura

```
apps/
  ingest/      worker Riot → Supabase (riot client, mappers, services, repositórios)
  web/         SPA React (pages, components/ui|shared, features/*, services, hooks, utils)
    e2e/       Playwright + axe e um mock do PostgREST com dados fictícios
packages/
  shared/      tipos do banco, filas coletadas, utilitários de Riot ID
supabase/
  migrations/  schema, views, RLS/grants e a RPC de ingestão
.github/workflows/
  ci.yml           lint · tipos · testes · audit · build · E2E/axe
  deploy-pages.yml build + deploy no GitHub Pages
  ingest.yml       cron de coleta (e disparo manual)
```

## Rodando localmente

Pré-requisitos: Node 22+ (o CI usa o 24).

```bash
npm install
```

### Sem Supabase (dados fictícios)

```bash
npm run mock-api -w @toon/web     # terminal 1 — PostgREST falso em :54321
npm run dev:mock -w @toon/web     # terminal 2 — http://localhost:5173
```

### Com um projeto Supabase de verdade

1. Aplique as migrations de `supabase/migrations` (com `npx supabase db push` ou colando no SQL Editor, em ordem).
2. Copie `apps/web/.env.example` para `apps/web/.env.local` e preencha a URL e a chave **anon**.
3. Copie `apps/ingest/.env.example` para `apps/ingest/.env` e preencha a `RIOT_API_KEY` e a chave **secreta**.
4. Cadastre os amigos e rode a primeira coleta:

```bash
npm run players:add -- "GameName#TAG"      # servidor padrão: br1
npm run ingest
npm run dev
```

## Deploy

1. **Supabase**: crie o projeto e aplique as migrations.
2. **Riot**: registre um produto em [developer.riotgames.com](https://developer.riotgames.com) para obter uma
   **Personal API Key**. A Development Key expira a cada 24 h e quebraria o cron.
3. **GitHub → Settings → Secrets and variables → Actions**
   - Secrets: `RIOT_API_KEY`, `SUPABASE_URL`, `SUPABASE_SECRET_KEY`
   - Variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` e, opcionalmente, `VITE_BASE_PATH` e `BACKFILL_DAYS`
4. **GitHub → Settings → Pages → Source: GitHub Actions**.
5. Cadastre os amigos pelo workflow **Add player** (Actions → Add player → Run workflow, um Riot ID por execução).
   Ele usa os mesmos secrets, então não precisa de `.env` local.
6. Rode o workflow **Ingest matches** manualmente uma vez. Para o histórico inicial, aumente `backfill_days`
   (até 365, vale para jogadores ainda não sincronizados) e, se quiser, `max_matches_per_player` (por fila).

> Workflows agendados do GitHub são pausados após 60 dias sem atividade no repositório.

## Qualidade

```bash
npm run lint          # ESLint (typescript-eslint strict, react, jsx-a11y strict)
npm run typecheck     # tsc --noEmit em todos os workspaces
npm test              # Vitest: utils, mappers, rate limiter, componentes e migrations + RLS (PGlite)
npm run test:e2e -w @toon/web   # Playwright + axe (WCAG 2.2 AA), desktop e mobile
```

Para usar um Chromium já instalado nos e2e: `PW_EXECUTABLE_PATH=/caminho/do/chromium npm run test:e2e -w @toon/web`.

- Os testes de banco aplicam as migrations num Postgres embutido (**PGlite**) e verificam colunas × tipos,
  a view `friend_participations` (só filas 420/440/450/2400, sem remakes, colegas de time), a RPC idempotente (partida,
  participantes, times e aumentos) e que a role `anon` **não** consegue escrever.
- Os testes E2E rodam contra o **build de produção** e falham em qualquer violação de acessibilidade.
  Eles já pegaram um bug real: textos `sr-only` alargavam a página no celular.
- Husky + lint-staged + commitlint (Conventional Commits) no pre-commit.

## Adaptações do guia de boas práticas

O guia assume Next.js + NestJS com API própria. Como aqui o site é estático e não há API HTTP própria:

- **Headers de segurança**: o GitHub Pages não permite headers, então a CSP vai numa `<meta>` injetada no build.
  `frame-ancestors`, HSTS e `X-Frame-Options` não podem ser aplicados assim.
- **JWT, bcrypt, CORS e rate limit de rotas** não se aplicam, porque não há login nem endpoints próprios. A
  autorização fica no banco (RLS + grants mínimos).
- **Usuário do banco com privilégio mínimo**: o worker usa a chave de serviço do Supabase, guardada só em
  GitHub Secrets. As funções de escrita (`ingest_match`, `link_participants_to_players`) só podem ser
  executadas pela `service_role`.
- **Componentes**: React com Vite (SPA) em vez de RSC/`next/image`. As rotas são carregadas com `React.lazy` e as imagens têm
  `width`/`height` fixos para evitar CLS.

## Design

Visual próprio criado no **Claude Design** (tema escuro, dourado/azul, Chakra Petch + Inter). Os tokens vivem
em [`apps/web/src/styles/tokens.css`](apps/web/src/styles/tokens.css).

## Aviso legal

Toon Dashboard isn't endorsed by Riot Games and doesn't reflect the views or opinions of Riot Games or anyone
officially involved in producing or managing Riot Games properties. Riot Games, and all associated properties
are trademarks or registered trademarks of Riot Games, Inc.
