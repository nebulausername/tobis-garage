-- §100 Freunde-Regel (Server). Anwenden als Migration „sd_ref_freunde“.
-- Zählt, wie viele Personen sich über den Code eines Mitglieds angemeldet haben.
-- Stempel und Einkäufe liegen weiter auf dem Gerät – der Server zählt nur Anmeldungen.
-- Tabelle ohne direkten Zugriff (RLS an, keine Policies); nur über geprüfte Funktionen.
create table if not exists public.sd_ref (
  invitee uuid primary key references public.sd_members(id) on delete cascade,
  inviter uuid not null references public.sd_members(id) on delete cascade,
  at timestamptz not null default now(),
  check (invitee <> inviter)
);
create index if not exists sd_ref_inviter_idx on public.sd_ref (inviter);
alter table public.sd_ref enable row level security;
revoke all on public.sd_ref from anon, authenticated;

-- Code wie in der App (refCode): SD + Vorname (höchstens 5 Buchstaben, Umlaute ersetzt) + letzte 3 Ziffern der Club-Nummer
create or replace function public.sd_ref_code(p_name text, p_card text)
returns text language sql immutable set search_path = public as $$
  select 'SD'
    || coalesce(nullif(left(regexp_replace(upper(
         replace(replace(replace(replace(replace(replace(replace(
           split_part(btrim(regexp_replace(coalesce(p_name, ''), '\s+', ' ', 'g')), ' ', 1),
           'ä', 'AE'), 'ö', 'OE'), 'ü', 'UE'), 'Ä', 'AE'), 'Ö', 'OE'), 'Ü', 'UE'), 'ß', 'SS') collate "C"),
         '[^A-Z]', '', 'g'), 5), ''), 'CLUB')
    || lpad(right(regexp_replace(coalesce(p_card, ''), '\D', '', 'g'), 3), 3, '0');
$$;

-- Eingeladene Person trägt den Code ein (einmal, nur neue Konten bis 14 Tage, nie sich selbst, Werber:in muss älter sein)
create or replace function public.sd_ref_join(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); me public.sd_members; k text := regexp_replace(upper(coalesce(p_code, '')), '[^A-Z0-9]', '', 'g'); ids uuid[];
begin
  select * into me from public.sd_members where id = uid;
  if uid is null or me.id is null then return jsonb_build_object('ok', false, 'reason', 'auth'); end if;
  if exists (select 1 from public.sd_ref where invitee = uid) then return jsonb_build_object('ok', false, 'reason', 'done'); end if;
  if me.created_at < now() - interval '14 days' then return jsonb_build_object('ok', false, 'reason', 'old'); end if;
  if k !~ '^SD[A-Z]{1,5}[0-9]{3}$' then return jsonb_build_object('ok', false, 'reason', 'unknown'); end if;
  if k = public.sd_ref_code(me.display_name, me.card_no) then return jsonb_build_object('ok', false, 'reason', 'self'); end if;
  select array_agg(m.id) into ids from (
    select id from public.sd_members
    where right(regexp_replace(card_no, '\D', '', 'g'), 3) = right(k, 3)
      and id <> uid and created_at < me.created_at
      and public.sd_ref_code(display_name, card_no) = k
    limit 2) m;
  -- keine oder mehrere Treffer: lieber nicht zählen als falsch zuordnen
  if coalesce(array_length(ids, 1), 0) <> 1 then return jsonb_build_object('ok', false, 'reason', 'unknown'); end if;
  insert into public.sd_ref (invitee, inviter) values (uid, ids[1]) on conflict (invitee) do nothing;
  return jsonb_build_object('ok', true);
end $$;

-- eigene Zahl (nur Anzahl, keine Namen)
create or replace function public.sd_ref_mine()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('n', (select count(*) from public.sd_ref where inviter = auth.uid()),
                            'in', exists (select 1 from public.sd_ref where invitee = auth.uid()));
$$;

revoke execute on function public.sd_ref_code(text, text), public.sd_ref_join(text), public.sd_ref_mine() from public, anon, authenticated;
grant execute on function public.sd_ref_join(text), public.sd_ref_mine() to authenticated;
