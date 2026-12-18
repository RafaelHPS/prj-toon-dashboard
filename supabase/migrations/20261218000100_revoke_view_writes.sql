-- Least privilege for the read model view.
--
-- Supabase's default privileges grant every privilege on new objects to anon and authenticated,
-- so friend_participations was created with INSERT/UPDATE/DELETE/TRUNCATE (and REFERENCES/TRIGGER)
-- for the public roles. The view is not updatable, so those grants had no effect, but the public
-- roles should hold only what the site uses: SELECT.

revoke all on public.friend_participations from anon, authenticated;

grant select on public.friend_participations to anon, authenticated;
