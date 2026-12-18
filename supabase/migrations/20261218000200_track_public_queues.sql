-- Scope change: Riot keeps ARAM: Mayhem (queue 2400) matches private (match-v5 omits them from the
-- id list and answers 403 by id, see RiotGames/developer-relations#1109 and #1204), so the
-- dashboard now tracks the public queues the group plays: 420 (Ranked Solo/Duo), 440 (Ranked
-- Flex) and 450 (ARAM). 2400 stays in the filter so its matches show up if Riot ever opens them.

-- queue_id is appended (create or replace view only accepts new columns at the end).
create or replace view public.friend_participations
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
  ) as teammate_player_ids,
  m.queue_id
from public.match_participants mp
join public.matches m on m.id = mp.match_id
where mp.player_id is not null
  and m.queue_id in (420, 440, 450, 2400)
  and not m.is_remake;

-- The empty Mayhem-only syncs already moved every player's cursor forward. Reset it so the next
-- run backfills the newly tracked queues (the worker then lists from BACKFILL_DAYS ago).
update public.players set last_synced_at = null;
