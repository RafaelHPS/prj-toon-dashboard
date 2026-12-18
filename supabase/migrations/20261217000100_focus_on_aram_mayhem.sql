-- Scope change approved with the design: the dashboard only covers ARAM: Mayhem (queue 2400,
-- "ARAM Desordem"). Ranked history is gone, augments and team objectives are stored, and every
-- statistic is derived from one read model (friend_participations) so the site can filter by
-- period (7 days / 30 days / season) and compute formations (duo → full five) client-side.
-- Queue id source: https://static.developer.riotgames.com/docs/lol/queues.json

-- ---------------------------------------------------------------------------
-- Ranked history and the old per-queue aggregates are no longer used.
-- ---------------------------------------------------------------------------
drop view if exists public.player_current_ranks;
drop view if exists public.player_queue_stats;
drop view if exists public.player_champion_stats;
drop view if exists public.duo_stats;
drop table if exists public.ranked_snapshots;

-- ---------------------------------------------------------------------------
-- Participant columns used by the design: augments picked and pentakills.
-- ---------------------------------------------------------------------------
alter table public.match_participants
  add column augment_ids integer[] not null default '{}',
  add column pentakills smallint not null default 0,
  add constraint ck_match_participants_pentakills check (pentakills >= 0);

-- ---------------------------------------------------------------------------
-- match_teams: per-team objectives shown on the match page (towers destroyed).
-- Kills and gold per team are summed from match_participants instead of duplicated here.
-- ---------------------------------------------------------------------------
create table public.match_teams (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches (id) on delete cascade,
  team_id smallint not null,
  is_win boolean not null,
  tower_kills smallint not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_match_teams_match_team unique (match_id, team_id),
  constraint ck_match_teams_tower_kills check (tower_kills >= 0)
);

create trigger trg_match_teams_updated_at before update on public.match_teams
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- augments: static catalog (name, rarity, icon) keyed by the id Riot puts in match-v5.
-- Filled separately from the match ingestion; rarity stays null until it is known, and the
-- site then shows the augment without a rarity instead of guessing one.
-- ---------------------------------------------------------------------------
create table public.augments (
  id uuid primary key default gen_random_uuid(),
  riot_augment_id integer not null,
  name text not null,
  rarity text,
  icon_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_augments_riot_augment_id unique (riot_augment_id),
  constraint ck_augments_rarity check (rarity in ('SILVER', 'GOLD', 'PRISMATIC'))
);

create trigger trg_augments_updated_at before update on public.augments
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- friend_participations: one row per tracked friend per ARAM: Mayhem match (remakes excluded),
-- with the ids of the other friends on the same team. Everything the site aggregates
-- (ranking, formations, champions, weekly results, augments, highlights) comes from here.
-- ---------------------------------------------------------------------------
create view public.friend_participations
with (security_invoker = true) as
select
  mp.match_id,
  m.riot_match_id,
  m.game_start_at,
  m.game_duration_seconds,
  mp.player_id,
  mp.champion_id,
  mp.champion_name,
  mp.team_id,
  mp.is_win,
  mp.kills,
  mp.deaths,
  mp.assists,
  (mp.total_minions_killed + mp.neutral_minions_killed) as creep_score,
  mp.gold_earned,
  mp.total_damage_dealt_to_champions as damage_to_champions,
  mp.pentakills,
  mp.item_ids,
  mp.augment_ids,
  coalesce(
    (
      select array_agg(mate.player_id order by mate.player_id)
      from public.match_participants mate
      where mate.match_id = mp.match_id
        and mate.team_id = mp.team_id
        and mate.player_id is not null
        and mate.player_id <> mp.player_id
    ),
    '{}'
  ) as teammate_player_ids
from public.match_participants mp
join public.matches m on m.id = mp.match_id
where mp.player_id is not null
  and m.queue_id = 2400
  and not m.is_remake;

create index idx_match_participants_match_team on public.match_participants (match_id, team_id);

-- ---------------------------------------------------------------------------
-- Security: same model as before (read-only anon, writes only through the service key).
-- Tables created after 20261129000300 receive the platform's default privileges again,
-- so writes are revoked explicitly for them.
-- ---------------------------------------------------------------------------
alter table public.match_teams enable row level security;
alter table public.augments enable row level security;

revoke insert, update, delete, truncate on public.match_teams, public.augments
  from anon, authenticated;

create policy match_teams_select_public on public.match_teams
  for select to anon, authenticated using (true);

create policy augments_select_public on public.augments
  for select to anon, authenticated using (true);

grant select on public.match_teams, public.augments, public.friend_participations
  to anon, authenticated;

-- ---------------------------------------------------------------------------
-- ingest_match: now also stores the teams (objectives). The old 2-argument version is dropped
-- so the worker cannot call a function that silently ignores teams.
-- ---------------------------------------------------------------------------
drop function if exists public.ingest_match(jsonb, jsonb);

create or replace function public.ingest_match(
  p_match jsonb,
  p_participants jsonb,
  p_teams jsonb
)
returns uuid
language plpgsql
security invoker
set search_path = ''
as $$
declare
  v_match_id uuid;
begin
  insert into public.matches (
    riot_match_id, platform_id, queue_id, game_mode, game_version,
    game_start_at, game_duration_seconds, is_remake
  )
  select
    m.riot_match_id, m.platform_id, m.queue_id, m.game_mode, m.game_version,
    m.game_start_at, m.game_duration_seconds, coalesce(m.is_remake, false)
  from jsonb_populate_record(null::public.matches, p_match) m
  on conflict (riot_match_id) do update set
    queue_id = excluded.queue_id,
    game_mode = excluded.game_mode,
    game_version = excluded.game_version,
    game_start_at = excluded.game_start_at,
    game_duration_seconds = excluded.game_duration_seconds,
    is_remake = excluded.is_remake
  returning id into v_match_id;

  insert into public.match_participants (
    match_id, player_id, puuid, participant_index, riot_id_game_name, riot_id_tag_line,
    champion_id, champion_name, champion_level, team_id, team_position, is_win,
    kills, deaths, assists, total_minions_killed, neutral_minions_killed, gold_earned,
    total_damage_dealt_to_champions, vision_score, item_ids, summoner_spell_ids,
    augment_ids, pentakills
  )
  select
    v_match_id, p.player_id, p.puuid, p.participant_index, p.riot_id_game_name,
    p.riot_id_tag_line, p.champion_id, p.champion_name, p.champion_level, p.team_id,
    coalesce(p.team_position, ''), p.is_win, p.kills, p.deaths, p.assists,
    p.total_minions_killed, p.neutral_minions_killed, p.gold_earned,
    p.total_damage_dealt_to_champions, p.vision_score,
    coalesce(p.item_ids, '{}'), coalesce(p.summoner_spell_ids, '{}'),
    coalesce(p.augment_ids, '{}'), coalesce(p.pentakills, 0)
  from jsonb_populate_recordset(null::public.match_participants, p_participants) p
  on conflict (match_id, puuid) do update set
    player_id = coalesce(excluded.player_id, public.match_participants.player_id),
    augment_ids = excluded.augment_ids,
    pentakills = excluded.pentakills;

  insert into public.match_teams (match_id, team_id, is_win, tower_kills)
  select v_match_id, t.team_id, t.is_win, coalesce(t.tower_kills, 0)
  from jsonb_populate_recordset(null::public.match_teams, coalesce(p_teams, '[]'::jsonb)) t
  on conflict (match_id, team_id) do update set
    is_win = excluded.is_win,
    tower_kills = excluded.tower_kills;

  return v_match_id;
end;
$$;

revoke execute on function public.ingest_match(jsonb, jsonb, jsonb)
  from public, anon, authenticated;
grant execute on function public.ingest_match(jsonb, jsonb, jsonb) to service_role;
