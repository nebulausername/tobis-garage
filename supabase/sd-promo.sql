-- Sömmerda Drinks · Promocodes (Migration sd_promo_codes)
-- Kunden lösen Codes in der Anmeldung („Tür“) oder im Kundenkonto ein; Admins (public.admins / is_admin())
-- legen Codes an, heben einen hervor und sehen Auswertungen. Coins landen im bestehenden Konto public.sd_kk_ledger.
-- Missbrauchsschutz: nur mit bestätigter Handynummer, je Code 1× pro Nummer (gepfefferter Hash, überlebt Kontolöschung),
-- höchstens 10 Fehlversuche pro Stunde und Konto.

alter table public.sd_kk_ledger drop constraint if exists sd_kk_ledger_kind_check;
alter table public.sd_kk_ledger add constraint sd_kk_ledger_kind_check
  check (kind = any (array['welcome_phone', 'order', 'mission', 'redeem', 'refund', 'bonus', 'promo']));

create table if not exists public.sd_promo (
  code        text primary key check (code ~ '^[A-Z0-9][A-Z0-9-]{2,23}$'),
  coins       int not null check (coins between 1 and 1000),
  label       text not null default '' check (char_length(label) <= 60),
  channel     text not null default 'all' check (channel in ('all', 'new', 'app')),
  max_uses    int check (max_uses is null or max_uses > 0),
  starts_at   timestamptz,
  ends_at     timestamptz,
  active      boolean not null default true,
  featured    boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);
-- höchstens ein hervorgehobener Code
create unique index if not exists sd_promo_one_featured on public.sd_promo ((true)) where featured;

create table if not exists public.sd_promo_redemptions (
  id          bigint generated always as identity primary key,
  code        text not null references public.sd_promo(code) on update cascade on delete restrict,
  member_id   uuid references public.sd_members(id) on delete set null,
  phone_hash  text not null,
  source      text not null check (source in ('auth', 'app')),
  coins       int not null,
  created_at  timestamptz not null default now(),
  unique (code, phone_hash)
);
create index if not exists sd_promo_red_code_at on public.sd_promo_redemptions (code, created_at desc);
create index if not exists sd_promo_red_member on public.sd_promo_redemptions (member_id);

create table if not exists public.sd_promo_fails (
  member_id  uuid not null,
  created_at timestamptz not null default now()
);
create index if not exists sd_promo_fails_m on public.sd_promo_fails (member_id, created_at desc);

alter table public.sd_promo enable row level security;
alter table public.sd_promo_redemptions enable row level security;
alter table public.sd_promo_fails enable row level security;
-- kein direkter Zugriff: alles läuft über die Funktionen unten

-- Status eines Codes (gemeinsam für Prüfen und Einlösen)
create or replace function public.sd_promo_state(p public.sd_promo)
returns text language sql stable set search_path = public as $$
  select case
    when not p.active then 'inactive'
    when p.starts_at is not null and now() < p.starts_at then 'not_started'
    when p.ends_at is not null and now() >= p.ends_at then 'expired'
    when p.max_uses is not null and (select count(*) from public.sd_promo_redemptions r where r.code = p.code) >= p.max_uses then 'used_up'
    else 'ok' end
$$;

-- Öffentlich: Code prüfen (ohne Einlösen), z. B. in der Anmeldung vor dem Konto
create or replace function public.sd_promo_check(p_code text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare p public.sd_promo; st text;
begin
  select * into p from public.sd_promo where code = upper(trim(p_code));
  if not found then return jsonb_build_object('ok', false, 'reason', 'unknown'); end if;
  st := public.sd_promo_state(p);
  if st <> 'ok' then return jsonb_build_object('ok', false, 'reason', st); end if;
  return jsonb_build_object('ok', true, 'code', p.code, 'coins', p.coins, 'label', p.label, 'channel', p.channel);
end $$;

-- Öffentlich: der hervorgehobene Code (für Banner in Anmeldung und Kundenkonto)
create or replace function public.sd_promo_featured()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce((select jsonb_build_object('code', p.code, 'coins', p.coins, 'label', p.label, 'channel', p.channel, 'ends_at', p.ends_at)
    from public.sd_promo p where p.featured and public.sd_promo_state(p) = 'ok' limit 1), 'null'::jsonb)
$$;

-- Angemeldet: Code einlösen
create or replace function public.sd_promo_redeem(p_code text, p_source text default 'app')
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); u auth.users; m public.sd_members; p public.sd_promo; st text; h text; bal int; src text;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  src := case when p_source = 'auth' then 'auth' else 'app' end;
  select * into u from auth.users where id = uid;
  if u.phone is null or u.phone_confirmed_at is null then return jsonb_build_object('ok', false, 'reason', 'phone_unconfirmed'); end if;
  select * into m from public.sd_members where id = uid;
  if not found then return jsonb_build_object('ok', false, 'reason', 'no_member'); end if;
  if (select count(*) from public.sd_promo_fails where member_id = uid and created_at > now() - interval '1 hour') >= 10 then
    return jsonb_build_object('ok', false, 'reason', 'too_many');
  end if;
  select * into p from public.sd_promo where code = upper(trim(p_code)) for update;
  if not found then
    insert into public.sd_promo_fails(member_id) values (uid);
    return jsonb_build_object('ok', false, 'reason', 'unknown');
  end if;
  st := public.sd_promo_state(p);
  if st <> 'ok' then return jsonb_build_object('ok', false, 'reason', st); end if;
  if p.channel = 'new' and m.created_at < now() - interval '24 hours' then return jsonb_build_object('ok', false, 'reason', 'new_only'); end if;
  if p.channel = 'app' and src = 'auth' then return jsonb_build_object('ok', false, 'reason', 'app_only'); end if;
  h := encode(extensions.digest((select v from public.sd_secret where k = 'phone_pepper') || u.phone, 'sha256'), 'hex');
  insert into public.sd_promo_redemptions(code, member_id, phone_hash, source, coins) values (p.code, uid, h, src, p.coins)
    on conflict (code, phone_hash) do nothing;
  if not found then return jsonb_build_object('ok', false, 'reason', 'already'); end if;
  insert into public.sd_kk_ledger(member_id, points, kind, ref) values (uid, p.coins, 'promo', 'Code ' || p.code);
  select coalesce(sum(points), 0) into bal from public.sd_kk_ledger where member_id = uid;
  return jsonb_build_object('ok', true, 'code', p.code, 'coins', p.coins, 'label', p.label, 'balance', bal);
end $$;

-- Admin: alle Codes mit Auswertung
create or replace function public.sd_promo_admin()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare res jsonb;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select jsonb_build_object(
    'codes', coalesce((select jsonb_agg(jsonb_build_object(
        'code', p.code, 'coins', p.coins, 'label', p.label, 'channel', p.channel, 'max_uses', p.max_uses,
        'starts_at', p.starts_at, 'ends_at', p.ends_at, 'active', p.active, 'featured', p.featured,
        'created_at', p.created_at, 'state', public.sd_promo_state(p),
        'uses', (select count(*) from public.sd_promo_redemptions r where r.code = p.code),
        'uses_auth', (select count(*) from public.sd_promo_redemptions r where r.code = p.code and r.source = 'auth'),
        'uses_7d', (select count(*) from public.sd_promo_redemptions r where r.code = p.code and r.created_at > now() - interval '7 days'),
        'coins_out', (select coalesce(sum(coins), 0) from public.sd_promo_redemptions r where r.code = p.code),
        'last_at', (select max(created_at) from public.sd_promo_redemptions r where r.code = p.code),
        'days', (select jsonb_agg(coalesce(c.n, 0) order by d.dy) from generate_series((current_date - 13)::timestamp, current_date::timestamp, interval '1 day') d(dy)
                 left join (select date_trunc('day', created_at) as dy, count(*) n from public.sd_promo_redemptions r where r.code = p.code group by 1) c on c.dy = d.dy)
      ) order by p.featured desc, p.created_at desc) from public.sd_promo p), '[]'::jsonb),
    'totals', jsonb_build_object(
      'uses', (select count(*) from public.sd_promo_redemptions),
      'coins', (select coalesce(sum(coins), 0) from public.sd_promo_redemptions),
      'members', (select count(distinct phone_hash) from public.sd_promo_redemptions),
      'new_30d', (select count(*) from public.sd_members where created_at > now() - interval '30 days'),
      'new_30d_code', (select count(distinct r.member_id) from public.sd_promo_redemptions r join public.sd_members m on m.id = r.member_id
                       where m.created_at > now() - interval '30 days' and r.source = 'auth'),
      'days', (select jsonb_agg(coalesce(c.n, 0) order by d.dy) from generate_series((current_date - 13)::timestamp, current_date::timestamp, interval '1 day') d(dy)
               left join (select date_trunc('day', created_at) as dy, count(*) n from public.sd_promo_redemptions group by 1) c on c.dy = d.dy))
  ) into res;
  return res;
end $$;

-- Admin: Code anlegen oder ändern (Code-Name ist der Schlüssel; Umbenennen über p_old)
create or replace function public.sd_promo_save(p jsonb, p_old text default null)
returns jsonb language plpgsql security definer set search_path = public as $$
declare c text := upper(trim(p->>'code')); o text := nullif(upper(trim(coalesce(p_old, ''))), '');
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if coalesce((p->>'featured')::boolean, false) then update public.sd_promo set featured = false where featured and code <> coalesce(o, c); end if;
  if o is not null then
    update public.sd_promo set code = c, coins = (p->>'coins')::int, label = coalesce(p->>'label', ''), channel = coalesce(p->>'channel', 'all'),
      max_uses = nullif(p->>'max_uses', '')::int, starts_at = nullif(p->>'starts_at', '')::timestamptz, ends_at = nullif(p->>'ends_at', '')::timestamptz,
      active = coalesce((p->>'active')::boolean, true), featured = coalesce((p->>'featured')::boolean, false), updated_at = now()
    where code = o;
    if not found then raise exception 'not_found'; end if;
  else
    insert into public.sd_promo(code, coins, label, channel, max_uses, starts_at, ends_at, active, featured)
    values (c, (p->>'coins')::int, coalesce(p->>'label', ''), coalesce(p->>'channel', 'all'), nullif(p->>'max_uses', '')::int,
      nullif(p->>'starts_at', '')::timestamptz, nullif(p->>'ends_at', '')::timestamptz, coalesce((p->>'active')::boolean, true), coalesce((p->>'featured')::boolean, false));
  end if;
  return jsonb_build_object('ok', true, 'code', c);
exception when unique_violation then return jsonb_build_object('ok', false, 'reason', 'exists');
  when check_violation then return jsonb_build_object('ok', false, 'reason', 'invalid');
end $$;

-- Admin: Code löschen – nur ohne Einlösungen (sonst deaktivieren, damit die Auswertung bleibt)
create or replace function public.sd_promo_delete(p_code text)
returns jsonb language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  if exists (select 1 from public.sd_promo_redemptions where code = upper(trim(p_code))) then return jsonb_build_object('ok', false, 'reason', 'has_uses'); end if;
  delete from public.sd_promo where code = upper(trim(p_code));
  return jsonb_build_object('ok', true);
end $$;

-- sd_me: zusätzlich Admin-Flag und eingelöste Codes
create or replace function public.sd_me()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare uid uuid := auth.uid(); m public.sd_members; u auth.users;
begin
  if uid is null then raise exception 'not_authenticated'; end if;
  select * into u from auth.users where id = uid;
  select * into m from public.sd_members where id = uid;
  if not found then return jsonb_build_object('member', false, 'admin', public.is_admin()); end if;
  return jsonb_build_object('member', true, 'name', m.display_name, 'card', m.card_no, 'avatar', m.avatar_url,
    'email', u.email, 'phone', u.phone, 'phone_ok', u.phone_confirmed_at is not null,
    'bonus', exists (select 1 from public.sd_kk_ledger where member_id = uid and kind = 'welcome_phone'),
    'bonus_blocked', u.phone_confirmed_at is not null and not exists (select 1 from public.sd_kk_ledger where member_id = uid and kind = 'welcome_phone')
      and exists (select 1 from public.sd_phone_claims where phone_hash = encode(extensions.digest((select v from public.sd_secret where k = 'phone_pepper') || u.phone, 'sha256'), 'hex')),
    'balance', coalesce((select sum(points) from public.sd_kk_ledger where member_id = uid), 0),
    'admin', public.is_admin(),
    'promos', coalesce((select jsonb_agg(jsonb_build_object('code', code, 'coins', coins, 'at', created_at) order by created_at) from public.sd_promo_redemptions where member_id = uid), '[]'::jsonb));
end $$;

revoke all on function public.sd_promo_state(public.sd_promo) from public, anon, authenticated;
revoke all on function public.sd_promo_check(text), public.sd_promo_featured(), public.sd_promo_redeem(text, text),
  public.sd_promo_admin(), public.sd_promo_save(jsonb, text), public.sd_promo_delete(text) from public;
grant execute on function public.sd_promo_check(text), public.sd_promo_featured() to anon, authenticated;
grant execute on function public.sd_promo_redeem(text, text), public.sd_promo_admin(), public.sd_promo_save(jsonb, text), public.sd_promo_delete(text) to authenticated;
revoke execute on function public.sd_promo_redeem(text, text), public.sd_promo_admin(), public.sd_promo_save(jsonb, text), public.sd_promo_delete(text) from anon;
revoke execute on function public.sd_promo_state(public.sd_promo) from anon, authenticated;
