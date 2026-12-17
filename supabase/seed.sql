-- Local development seed (used by `supabase db reset`).
-- Real friends are added with `npm run players:add -- "GameName#TAG"`, which resolves the PUUID
-- through the Riot API. This placeholder only exists so a fresh local database is not empty.
insert into public.players (game_name, tag_line, platform)
values ('ExamplePlayer', 'BR1', 'br1')
on conflict do nothing;
