-- Core tables for the Toon Dashboard.
-- Conventions (guide §20): english snake_case, uuid PKs, created_at/updated_at on every table,
-- timestamptz (UTC), idx_* indexes and uq_* unique constraints.

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- players: the tracked group of friends
-- ---------------------------------------------------------------------------
create table public.players (
  id uuid primary key default gen_random_uuid(),
  puuid text,
  game_name text not null,
  tag_line text not null,
  platform text not null default 'br1',
  profile_icon_id integer,
  summoner_level integer,
  is_active boolean not null default true,
  last_synced_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_players_puuid unique (puuid),
  constraint ck_players_platform check (platform ~ '^[a-z]{2,4}[0-9]?$')
);

-- Riot IDs are case-insensitive, so uniqueness must be too.
create unique index uq_players_riot_id on public.players (lower(game_name), lower(tag_line));

-- ---------------------------------------------------------------------------
-- matches: one row per Riot match (deduplicated across friends)
-- ---------------------------------------------------------------------------
create table public.matches (
  id uuid primary key default gen_random_uuid(),
  riot_match_id text not null,
  platform_id text not null,
  queue_id integer not null,
  game_mode text not null,
  game_version text not null,
  game_start_at timestamptz not null,
  game_duration_seconds integer not null,
  -- Remakes (early surrender) are kept for the match history but excluded from stats.
  is_remake boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_matches_riot_match_id unique (riot_match_id),
  constraint ck_matches_duration check (game_duration_seconds >= 0)
);

create index idx_matches_game_start_at on public.matches (game_start_at desc);
create index idx_matches_queue_id on public.matches (queue_id);

-- ---------------------------------------------------------------------------
-- match_participants: all 10 players of each match (needed for the scoreboard).
-- player_id is filled only when the participant is one of the tracked friends.
-- ---------------------------------------------------------------------------
create table public.match_participants (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches (id) on delete cascade,
  player_id uuid references public.players (id) on delete set null,
  puuid text not null,
  participant_index smallint not null,
  riot_id_game_name text,
  riot_id_tag_line text,
  champion_id integer not null,
  champion_name text not null,
  champion_level smallint not null,
  team_id smallint not null,
  team_position text not null default '',
  is_win boolean not null,
  kills smallint not null,
  deaths smallint not null,
  assists smallint not null,
  total_minions_killed integer not null,
  neutral_minions_killed integer not null,
  gold_earned integer not null,
  total_damage_dealt_to_champions integer not null,
  vision_score integer not null,
  item_ids integer[] not null default '{}',
  summoner_spell_ids integer[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint uq_match_participants_match_puuid unique (match_id, puuid),
  -- 100/200 on Summoner's Rift; Arena stores the sub-team (1–8) here instead.
  constraint ck_match_participants_team check (team_id >= 0)
);

create index idx_match_participants_player_id on public.match_participants (player_id)
  where player_id is not null;
create index idx_match_participants_puuid on public.match_participants (puuid);
create index idx_match_participants_champion_id on public.match_participants (champion_id);

-- ---------------------------------------------------------------------------
-- ranked_snapshots: league entries over time (LP history). The worker only inserts a new
-- snapshot when something changed, so the table stays small.
-- ---------------------------------------------------------------------------
create table public.ranked_snapshots (
  id uuid primary key default gen_random_uuid(),
  player_id uuid not null references public.players (id) on delete cascade,
  queue_type text not null,
  tier text not null,
  rank text not null,
  league_points smallint not null,
  wins integer not null,
  losses integer not null,
  captured_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ck_ranked_snapshots_queue_type check (
    queue_type in ('RANKED_SOLO_5x5', 'RANKED_FLEX_SR')
  )
);

create index idx_ranked_snapshots_player_queue_captured
  on public.ranked_snapshots (player_id, queue_type, captured_at desc);

-- ---------------------------------------------------------------------------
-- sync_runs: observability of the scheduled ingestion job
-- ---------------------------------------------------------------------------
create table public.sync_runs (
  id uuid primary key default gen_random_uuid(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'RUNNING',
  matches_inserted integer not null default 0,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint ck_sync_runs_status check (status in ('RUNNING', 'SUCCESS', 'FAILED'))
);

create index idx_sync_runs_started_at on public.sync_runs (started_at desc);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
create trigger trg_players_updated_at before update on public.players
  for each row execute function public.set_updated_at();
create trigger trg_matches_updated_at before update on public.matches
  for each row execute function public.set_updated_at();
create trigger trg_match_participants_updated_at before update on public.match_participants
  for each row execute function public.set_updated_at();
create trigger trg_ranked_snapshots_updated_at before update on public.ranked_snapshots
  for each row execute function public.set_updated_at();
create trigger trg_sync_runs_updated_at before update on public.sync_runs
  for each row execute function public.set_updated_at();
