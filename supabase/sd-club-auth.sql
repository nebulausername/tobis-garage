-- Sömmerda Drinks Club · Türsteher (eingespielt als Migration „sd_club_auth“ im Projekt vape-am-dom)
-- Konto, Kronkorken-Buchungen, 100er-Startbonus 1× pro Handynummer (für immer, gehasht).
-- Getestet: ohne bestätigte Nummer → phone_unconfirmed; 1. Mal → +100; 2. Mal → already_have;
--           anderes Konto mit derselben Nummer → phone_used.
create table public.sd_members (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Club-Mitglied' check (char_length(display_name) between 1 and 60),
  card_no text unique not null,
  avatar_url text,
  created_at timestamptz not null default now()
);
create table public.sd_kk_ledger (
  id bigint generated always as identity primary key,
  member_id uuid not null references public.sd_members(id) on delete cascade,
  points int not null,
  kind text not null check (kind in ('welcome_phone','order','mission','redeem','refund','bonus')),
  ref text,
  created_at timestamptz not null default now()
);
create index on public.sd_kk_ledger(member_id, created_at desc);
create unique index sd_kk_one_welcome on public.sd_kk_ledger(member_id) where kind = 'welcome_phone';
create table public.sd_phone_claims (phone_hash text primary key, claimed_at timestamptz not null default now());
create table public.sd_secret (k text primary key, v text not null);
insert into public.sd_secret values ('phone_pepper', encode(extensions.gen_random_bytes(32), 'hex'));

alter table public.sd_members enable row level security;
alter table public.sd_kk_ledger enable row level security;
alter table public.sd_phone_claims enable row level security;   -- bewusst ohne Policy: nur über Funktionen
alter table public.sd_secret enable row level security;         -- bewusst ohne Policy
create policy sd_members_own on public.sd_members for select using (id = (select auth.uid()));
create policy sd_members_admin on public.sd_members for select using (public.is_admin());
create policy sd_kk_own on public.sd_kk_ledger for select using (member_id = (select auth.uid()));
create policy sd_kk_admin on public.sd_kk_ledger for select using (public.is_admin());
revoke all on public.sd_phone_claims, public.sd_secret from anon, authenticated;

create function public.sd_new_card() returns text language plpgsql volatile security definer set search_path = public as $$
declare c text;
begin
  loop
    c := lpad((floor(random() * 100000000))::bigint::text, 8, '0');
    exit when not exists (select 1 from public.sd_members where card_no = c);
  end loop;
  return c;
end $$;

-- Neuer Auth-User: Club-Konto immer; Vape-am-Dom-Profil nur bei Registrierung mit Telefon (deren Formular).
-- Vorher scheiterte jede Anmeldung ohne Telefon (Google) an der Telefon-Prüfung in profiles.
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
declare nm text := coalesce(nullif(trim(new.raw_user_meta_data->>'full_name'), ''), nullif(trim(new.raw_user_meta_data->>'name'), ''));
begin
  insert into public.sd_members(id, display_name, card_no, avatar_url)
  values (new.id, left(coalesce(nm, 'Club-Mitglied'), 60), public.sd_new_card(),
          nullif(left(coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture', ''), 500), ''))
  on conflict (id) do nothing;
  if coalesce(nullif(trim(new.raw_user_meta_data->>'phone'), ''), '') <> '' then
    insert into public.profiles(id, full_name, phone, email, age_confirmed, marketing_ok)
    values (new.id, coalesce(nm, 'Gast'), trim(new.raw_user_meta_data->>'phone'), new.email,
      coalesce((new.raw_user_meta_data->>'age_confirmed')::boolean, false),
      coalesce((new.raw_user_meta_data->>'marketing_ok')::boolean, false));
  end if;
  return new;
end $$;

create function public.sd_me() returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); m public.sd_members; u auth.users;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  select * into u from auth.users where id = uid;
  select * into m from public.sd_members where id = uid;
  if not found then return jsonb_build_object('member', false); end if;
  return jsonb_build_object('member', true, 'name', m.display_name, 'card', m.card_no, 'avatar', m.avatar_url,
    'email', u.email, 'phone', u.phone, 'phone_ok', u.phone_confirmed_at is not null,
    'bonus', exists (select 1 from public.sd_kk_ledger where member_id = uid and kind = 'welcome_phone'),
    'bonus_blocked', u.phone_confirmed_at is not null and not exists (select 1 from public.sd_kk_ledger where member_id = uid and kind = 'welcome_phone')
      and exists (select 1 from public.sd_phone_claims where phone_hash = encode(extensions.digest((select v from public.sd_secret where k = 'phone_pepper') || u.phone, 'sha256'), 'hex')),
    'balance', coalesce((select sum(points) from public.sd_kk_ledger where member_id = uid), 0));
end $$;

create function public.sd_set_name(p_name text) returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not_authenticated'; end if;
  if char_length(trim(coalesce(p_name, ''))) not between 2 and 40 then raise exception 'name_invalid'; end if;
  update public.sd_members set display_name = trim(p_name) where id = auth.uid();
end $$;

create function public.sd_claim_phone_bonus() returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); u auth.users; h text; bal int;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  select * into u from auth.users where id = uid;
  if u.phone is null or u.phone_confirmed_at is null then return jsonb_build_object('granted', false, 'reason', 'phone_unconfirmed'); end if;
  insert into public.sd_members(id, card_no) values (uid, public.sd_new_card()) on conflict (id) do nothing;
  if exists (select 1 from public.sd_kk_ledger where member_id = uid and kind = 'welcome_phone') then
    return jsonb_build_object('granted', false, 'reason', 'already_have', 'balance', (select coalesce(sum(points),0) from public.sd_kk_ledger where member_id = uid));
  end if;
  h := encode(extensions.digest((select v from public.sd_secret where k = 'phone_pepper') || u.phone, 'sha256'), 'hex');
  insert into public.sd_phone_claims(phone_hash) values (h) on conflict do nothing;
  if not found then return jsonb_build_object('granted', false, 'reason', 'phone_used'); end if;
  insert into public.sd_kk_ledger(member_id, points, kind, ref) values (uid, 100, 'welcome_phone', 'Startbonus Handynummer');
  select coalesce(sum(points), 0) into bal from public.sd_kk_ledger where member_id = uid;
  return jsonb_build_object('granted', true, 'points', 100, 'balance', bal);
end $$;

revoke execute on function public.sd_new_card() from public, anon, authenticated;
revoke execute on function public.sd_me(), public.sd_set_name(text), public.sd_claim_phone_bonus() from public, anon;
grant execute on function public.sd_me(), public.sd_set_name(text), public.sd_claim_phone_bonus() to authenticated;

-- ===== Migration „sd_delete_and_sms_guard“ =====
-- Konto löschen (DSGVO Art. 17): nur das eigene; Kaskade entfernt Club-Konto und Buchungen.
-- Der Bonus-Hash in sd_phone_claims bleibt (ohne Personenbezug), damit der Startbonus nicht erneut abholbar ist.
create function public.sd_delete_account() returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  begin
    delete from auth.users where id = uid;
  exception when foreign_key_violation then
    return jsonb_build_object('deleted', false, 'reason', 'has_orders');
  end;
  return jsonb_build_object('deleted', true);
end $$;
revoke execute on function public.sd_delete_account() from public, anon;
grant execute on function public.sd_delete_account() to authenticated;

-- SMS-Wächter für den Send-SMS-Hook (Edge Function sd-send-sms): Länder, Limits pro Konto/Nummer/Tag
create table public.sd_sms_log (
  id bigint generated always as identity primary key,
  user_id uuid, phone_hash text not null, cc text not null, ok boolean not null, reason text,
  created_at timestamptz not null default now()
);
create index on public.sd_sms_log(user_id, created_at desc);
create index on public.sd_sms_log(phone_hash, created_at desc);
create index on public.sd_sms_log(created_at desc);
alter table public.sd_sms_log enable row level security;   -- bewusst ohne Policy
revoke all on public.sd_sms_log from anon, authenticated;

create function public.sd_sms_allow(p_uid uuid, p_phone text) returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare ph text := regexp_replace(coalesce(p_phone, ''), '[^0-9]', '', 'g'); cc text; h text; why text := null;
begin
  cc := case when ph ~ '^(49|43|41|48|90|31)' then substr(ph, 1, 2) else '' end;
  h := encode(extensions.digest((select v from public.sd_secret where k = 'phone_pepper') || ph, 'sha256'), 'hex');
  if length(ph) < 8 or length(ph) > 15 then why := 'phone_invalid';
  elsif cc = '' then why := 'country_blocked';
  elsif (select count(*) from public.sd_sms_log where user_id = p_uid and ok and created_at > now() - interval '15 minutes') >= 3 then why := 'user_burst';
  elsif (select count(*) from public.sd_sms_log where user_id = p_uid and ok and created_at > now() - interval '1 day') >= 6 then why := 'user_day';
  elsif (select count(*) from public.sd_sms_log where phone_hash = h and ok and created_at > now() - interval '1 day') >= 5 then why := 'phone_day';
  elsif (select count(*) from public.sd_sms_log where ok and created_at > now() - interval '1 day') >= 400 then why := 'global_day';
  elsif (select count(*) from public.sd_sms_log where not ok and user_id = p_uid and created_at > now() - interval '1 hour') >= 10 then why := 'user_blocked';
  end if;
  insert into public.sd_sms_log(user_id, phone_hash, cc, ok, reason) values (p_uid, h, coalesce(nullif(cc, ''), '??'), why is null, why);
  delete from public.sd_sms_log where created_at < now() - interval '30 days';
  return jsonb_build_object('ok', why is null, 'reason', why);
end $$;
revoke execute on function public.sd_sms_allow(uuid, text) from public, anon, authenticated;
grant execute on function public.sd_sms_allow(uuid, text) to service_role;
