-- §78 Challenges-Warteliste (Server). Anwenden als Migration „sd_wait_challenges_waitlist“.
-- Tabelle ohne direkten Zugriff (RLS an, keine Policies); nur über geprüfte Funktionen.
create table if not exists public.sd_wait (
  member_id uuid primary key references public.sd_members(id) on delete cascade,
  fav text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.sd_wait enable row level security;
revoke all on public.sd_wait from anon, authenticated;

-- eintragen / Favoriten ändern (nur eigener Eintrag, Favoriten nur aus sd_dreh_cfg)
create or replace function public.sd_wait_join(p_fav text[])
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); f text[];
begin
  if uid is null or not exists (select 1 from public.sd_members where id = uid) then
    return jsonb_build_object('ok', false, 'reason', 'Bitte zuerst im Club anmelden.');
  end if;
  f := coalesce((select array_agg(distinct x order by x) from unnest(coalesce(p_fav, '{}'::text[])) x
                 where x in (select fmt from public.sd_dreh_cfg)), '{}'::text[]);
  insert into public.sd_wait (member_id, fav) values (uid, f)
    on conflict (member_id) do update set fav = excluded.fav, updated_at = now();
  return jsonb_build_object('ok', true, 'fav', to_jsonb(f), 'at', (select created_at from public.sd_wait where member_id = uid));
end $$;

create or replace function public.sd_wait_leave()
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then return jsonb_build_object('ok', false, 'reason', 'Bitte zuerst im Club anmelden.'); end if;
  delete from public.sd_wait where member_id = auth.uid();
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.sd_wait_mine()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce((select jsonb_build_object('in', true, 'fav', to_jsonb(fav), 'at', created_at) from public.sd_wait where member_id = auth.uid()),
                  jsonb_build_object('in', false));
$$;

-- nur Inhaber-Konto: Zahlen, Favoriten, Liste (Name, Kartennummer, Favoriten, seit)
create or replace function public.sd_wait_admin()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'total', (select count(*) from public.sd_wait),
    'week', (select count(*) from public.sd_wait where created_at > now() - interval '7 days'),
    'favs', coalesce((select jsonb_object_agg(fmt, n) from (select x fmt, count(*) n from public.sd_wait, unnest(fav) x group by x) q), '{}'::jsonb),
    'rows', coalesce((select jsonb_agg(jsonb_build_object('name', m.display_name, 'card', m.card_no, 'fav', to_jsonb(w.fav), 'at', w.created_at) order by w.created_at desc)
                      from (select * from public.sd_wait order by created_at desc limit 300) w join public.sd_members m on m.id = w.member_id), '[]'::jsonb));
end $$;

revoke execute on function public.sd_wait_join(text[]), public.sd_wait_leave(), public.sd_wait_mine(), public.sd_wait_admin() from public, anon;
grant execute on function public.sd_wait_join(text[]), public.sd_wait_leave(), public.sd_wait_mine(), public.sd_wait_admin() to authenticated;

-- §102 Nachricht zur Warteliste. Anwenden als Migration „sd_wait_message“.
-- why = „Warum willst du mitmachen?“ (bis 140 Zeichen), say = stärkster Satz (bis 80). Beides freiwillig, nur für den Laden sichtbar.
alter table public.sd_wait add column if not exists why text not null default '';
alter table public.sd_wait add column if not exists say text not null default '';
alter table public.sd_wait drop constraint if exists sd_wait_why_len, drop constraint if exists sd_wait_say_len;
alter table public.sd_wait add constraint sd_wait_why_len check (char_length(why) <= 140), add constraint sd_wait_say_len check (char_length(say) <= 80);

-- eine Zeile ohne Steuerzeichen und unsichtbare Zeichen, gekürzt
create or replace function public.sd_wait_txt(p text, n int)
returns text language sql immutable set search_path = public as $$
  select btrim(left(btrim(regexp_replace(regexp_replace(coalesce(p, ''), '[\u200B\u200E\u200F\u202A-\u202E\u2060-\u2069\uFEFF]', '', 'g'), '[[:cntrl:][:space:]]+', ' ', 'g')), n));
$$;
-- Kontaktdaten und Links bleiben draußen (Schutz, viele sind jung)
create or replace function public.sd_wait_contact(p text)
returns boolean language sql immutable set search_path = public as $$
  select p ~* '(https?:|www\.|[a-z0-9-]\.(de|com|net|org|io|me|gg|app)\M|\S@\S)' or p ~ '(\d[\s./()+-]*){7,}';
$$;

create or replace function public.sd_wait_put(p_fav text[], p_why text, p_say text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare j jsonb; w text := public.sd_wait_txt(p_why, 140); y text := public.sd_wait_txt(p_say, 80);
begin
  if public.sd_wait_contact(w) or public.sd_wait_contact(y) then
    return jsonb_build_object('ok', false, 'reason', 'Bitte keine Telefonnummern, E-Mail-Adressen oder Links.');
  end if;
  j := public.sd_wait_join(p_fav);
  if not coalesce((j->>'ok')::boolean, false) then return j; end if;
  update public.sd_wait set why = w, say = y, updated_at = now() where member_id = auth.uid();
  return j || jsonb_build_object('why', w, 'say', y);
end $$;

create or replace function public.sd_wait_mine()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce((select jsonb_build_object('in', true, 'fav', to_jsonb(fav), 'at', created_at, 'why', why, 'say', say) from public.sd_wait where member_id = auth.uid()),
                  jsonb_build_object('in', false));
$$;

create or replace function public.sd_wait_admin()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object(
    'total', (select count(*) from public.sd_wait),
    'week', (select count(*) from public.sd_wait where created_at > now() - interval '7 days'),
    'favs', coalesce((select jsonb_object_agg(fmt, n) from (select x fmt, count(*) n from public.sd_wait, unnest(fav) x group by x) q), '{}'::jsonb),
    'rows', coalesce((select jsonb_agg(jsonb_build_object('name', m.display_name, 'card', m.card_no, 'fav', to_jsonb(w.fav), 'at', w.created_at, 'why', w.why, 'say', w.say) order by w.created_at desc)
                      from (select * from public.sd_wait order by created_at desc limit 300) w join public.sd_members m on m.id = w.member_id), '[]'::jsonb));
end $$;

revoke execute on function public.sd_wait_txt(text, int), public.sd_wait_contact(text), public.sd_wait_put(text[], text, text) from public, anon, authenticated;
grant execute on function public.sd_wait_put(text[], text, text) to authenticated;
