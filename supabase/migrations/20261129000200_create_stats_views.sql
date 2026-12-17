-- Read-model views consumed by the web app.
-- They expose raw SUMS per (player, queue[, champion]) instead of ratios so the frontend can
-- aggregate any queue filter correctly (sum of kills / sum of deaths, not average of KDAs).
-- security_invoker = true makes the views respect the RLS policies of the underlying tables.

create view public.player_queue_stats
with (security_invoker = true) as
select
  mp.player_id,
  m.queue_id,
  count(*)::integer as games,
  (count(*) filter (where mp.is_win))::integer as wins,
  sum(mp.kills)::integer as kills,
  sum(mp.deaths)::integer as deaths,
  sum(mp.assists)::integer as assists,
  sum(mp.total_minions_killed + mp.neutral_minions_killed)::integer as creep_score,
  sum(mp.gold_earned)::bigint as gold_earned,
  sum(mp.total_damage_dealt_to_champions)::bigint as damage_to_champions,
  sum(mp.vision_score)::integer as vision_score,
  sum(m.game_duration_seconds)::bigint as duration_seconds,
  max(m.game_start_at) as last_played_at
from public.match_participants mp
join public.matches m on m.id = mp.match_id
where mp.player_id is not null
  and not m.is_remake
group by mp.player_id, m.queue_id;

create view public.player_champion_stats
with (security_invoker = true) as
select
  mp.player_id,
  m.queue_id,
  mp.champion_id,
  mp.champion_name,
  count(*)::integer as games,
  (count(*) filter (where mp.is_win))::integer as wins,
  sum(mp.kills)::integer as kills,
  sum(mp.deaths)::integer as deaths,
  sum(mp.assists)::integer as assists,
  sum(mp.total_minions_killed + mp.neutral_minions_killed)::integer as creep_score,
  sum(m.game_duration_seconds)::bigint as duration_seconds
from public.match_participants mp
join public.matches m on m.id = mp.match_id
where mp.player_id is not null
  and not m.is_remake
group by mp.player_id, m.queue_id, mp.champion_id, mp.champion_name;

-- Pairs of friends that played on the same team. Each pair appears once (player_id < partner_id).
create view public.duo_stats
with (security_invoker = true) as
select
  a.player_id,
  b.player_id as partner_id,
  m.queue_id,
  count(*)::integer as games,
  (count(*) filter (where a.is_win))::integer as wins,
  max(m.game_start_at) as last_played_at
from public.match_participants a
join public.match_participants b
  on b.match_id = a.match_id
  and b.team_id = a.team_id
  and b.player_id is not null
  and a.player_id < b.player_id
join public.matches m on m.id = a.match_id
where a.player_id is not null
  and not m.is_remake
group by a.player_id, b.player_id, m.queue_id;

-- Latest ranked entry per player and queue.
create view public.player_current_ranks
with (security_invoker = true) as
select distinct on (rs.player_id, rs.queue_type)
  rs.player_id,
  rs.queue_type,
  rs.tier,
  rs.rank,
  rs.league_points,
  rs.wins,
  rs.losses,
  rs.captured_at
from public.ranked_snapshots rs
order by rs.player_id, rs.queue_type, rs.captured_at desc;
