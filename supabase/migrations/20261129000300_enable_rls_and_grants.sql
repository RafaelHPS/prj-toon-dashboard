-- Security model
-- * The public site uses the anon (publishable) key: read-only, enforced here by RLS + grants.
-- * The ingestion worker uses the secret service key (GitHub Secrets only), which bypasses RLS.
-- * Deny by default: no write policies exist for anon/authenticated.

alter table public.players enable row level security;
alter table public.matches enable row level security;
alter table public.match_participants enable row level security;
alter table public.ranked_snapshots enable row level security;
alter table public.sync_runs enable row level security;

-- Belt and braces: remove any write privilege the platform defaults may have granted.
revoke insert, update, delete, truncate on all tables in schema public from anon, authenticated;

create policy players_select_public on public.players
  for select to anon, authenticated using (is_active);

create policy matches_select_public on public.matches
  for select to anon, authenticated using (true);

create policy match_participants_select_public on public.match_participants
  for select to anon, authenticated using (true);

create policy ranked_snapshots_select_public on public.ranked_snapshots
  for select to anon, authenticated using (true);

create policy sync_runs_select_public on public.sync_runs
  for select to anon, authenticated using (status <> 'RUNNING');

grant select on public.players, public.matches, public.match_participants,
  public.ranked_snapshots to anon, authenticated;

-- sync_runs: only non-sensitive columns are readable (error_message stays private).
revoke select on public.sync_runs from anon, authenticated;
grant select (id, started_at, finished_at, status, matches_inserted)
  on public.sync_runs to anon, authenticated;

grant select on public.player_queue_stats, public.player_champion_stats, public.duo_stats,
  public.player_current_ranks to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Worker helper: link participants to players after a friend is added later
-- (their older participations were stored with player_id = null).
-- ---------------------------------------------------------------------------
create or replace function public.link_participants_to_players()
returns integer
language sql
security invoker
set search_path = ''
as $$
  with linked as (
    update public.match_participants mp
    set player_id = p.id
    from public.players p
    where mp.puuid = p.puuid
      and mp.player_id is null
    returning mp.id
  )
  select count(*)::integer from linked;
$$;

revoke execute on function public.link_participants_to_players() from public, anon, authenticated;
grant execute on function public.link_participants_to_players() to service_role;
revoke execute on function public.set_updated_at() from public, anon, authenticated;
