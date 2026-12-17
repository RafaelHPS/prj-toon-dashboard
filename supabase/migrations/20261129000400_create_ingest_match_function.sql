-- Atomic upsert of one match and its participants, called by the ingestion worker via RPC.
-- Doing both inserts in one transaction guarantees we never store a match without participants
-- (which the worker would then skip forever, because it only fetches unknown match ids).

create or replace function public.ingest_match(p_match jsonb, p_participants jsonb)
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
    total_damage_dealt_to_champions, vision_score, item_ids, summoner_spell_ids
  )
  select
    v_match_id, p.player_id, p.puuid, p.participant_index, p.riot_id_game_name,
    p.riot_id_tag_line, p.champion_id, p.champion_name, p.champion_level, p.team_id,
    coalesce(p.team_position, ''), p.is_win, p.kills, p.deaths, p.assists,
    p.total_minions_killed, p.neutral_minions_killed, p.gold_earned,
    p.total_damage_dealt_to_champions, p.vision_score,
    coalesce(p.item_ids, '{}'), coalesce(p.summoner_spell_ids, '{}')
  from jsonb_populate_recordset(null::public.match_participants, p_participants) p
  on conflict (match_id, puuid) do update set
    player_id = coalesce(excluded.player_id, public.match_participants.player_id);

  return v_match_id;
end;
$$;

revoke execute on function public.ingest_match(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.ingest_match(jsonb, jsonb) to service_role;
