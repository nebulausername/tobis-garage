-- ===== Migration „sd_intro_bonus“ =====
-- Einführungsbonus: die ersten 10 Mitglieder, die ihre Handynummer bestätigen, bekommen +50 Coins
-- zusätzlich zum Startbonus. Vergabe atomar (Advisory Lock), einmal pro Nummer (hängt am Startbonus,
-- der über sd_phone_claims schon einmal pro Nummer gilt – auch nach Kontolöschung).

alter table public.sd_kk_ledger drop constraint if exists sd_kk_ledger_kind_check;
alter table public.sd_kk_ledger add constraint sd_kk_ledger_kind_check
  check (kind = any (array['welcome_phone','order','mission','redeem','refund','bonus','promo','intro']));

create table if not exists public.sd_intro_cfg (
  id boolean primary key default true check (id),
  slots int not null default 10 check (slots between 0 and 1000),
  coins int not null default 50 check (coins between 1 and 1000),
  active boolean not null default true,
  updated_at timestamptz not null default now()
);
insert into public.sd_intro_cfg(id) values (true) on conflict do nothing;

create table if not exists public.sd_intro (
  slot int primary key check (slot >= 1),
  member_id uuid references public.sd_members(id) on delete set null,
  coins int not null,
  created_at timestamptz not null default now()
);
alter table public.sd_intro_cfg enable row level security;   -- bewusst ohne Policy
alter table public.sd_intro enable row level security;
revoke all on public.sd_intro_cfg, public.sd_intro from anon, authenticated;

-- öffentlich: wie viele Plätze sind noch frei (für den Zähler in der Anmeldung)
create or replace function public.sd_intro_left()
returns jsonb language sql stable security definer set search_path = public as $$
  select jsonb_build_object('active', c.active, 'slots', c.slots, 'coins', c.coins,
    'taken', (select count(*) from public.sd_intro), 'left', greatest(0, c.slots - (select count(*) from public.sd_intro)))
  from public.sd_intro_cfg c
$$;

create or replace function public.sd_claim_phone_bonus() returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare uid uuid := auth.uid(); u auth.users; h text; bal int; c public.sd_intro_cfg; n int; ip int := 0; slot_no int := null;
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
  -- Einführungsbonus: nur die ersten N (gleichzeitige Anmeldungen warten auf die Sperre)
  perform pg_advisory_xact_lock(hashtext('sd_intro'));
  select * into c from public.sd_intro_cfg;
  select count(*) into n from public.sd_intro;
  if c.active and n < c.slots then
    slot_no := n + 1; ip := c.coins;
    insert into public.sd_intro(slot, member_id, coins) values (slot_no, uid, ip);
    insert into public.sd_kk_ledger(member_id, points, kind, ref) values (uid, ip, 'intro', 'Einführungsbonus Platz ' || slot_no);
  end if;
  select coalesce(sum(points), 0) into bal from public.sd_kk_ledger where member_id = uid;
  return jsonb_build_object('granted', true, 'points', 100, 'intro', ip, 'intro_slot', slot_no, 'intro_slots', c.slots, 'balance', bal);
end $$;

-- Admin: Stand und Plätze; Schalter (Plätze/Coins/aktiv)
create or replace function public.sd_intro_admin()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return (select jsonb_build_object('active', c.active, 'slots', c.slots, 'coins', c.coins,
    'taken', (select count(*) from public.sd_intro),
    'list', coalesce((select jsonb_agg(jsonb_build_object('slot', i.slot, 'at', i.created_at, 'coins', i.coins,
       'name', coalesce(m.display_name, 'Gelöschtes Konto'), 'card', m.card_no) order by i.slot)
       from public.sd_intro i left join public.sd_members m on m.id = i.member_id), '[]'::jsonb))
    from public.sd_intro_cfg c);
end $$;

create or replace function public.sd_intro_save(p_slots int, p_coins int, p_active boolean)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  update public.sd_intro_cfg set slots = greatest(p_slots, (select count(*)::int from public.sd_intro)), coins = p_coins, active = p_active, updated_at = now();
  return jsonb_build_object('ok', true);
exception when check_violation then return jsonb_build_object('ok', false, 'reason', 'invalid');
end $$;

-- sd_me: Einführungsbonus mitliefern (Platz + Coins), damit der Client ihn spiegelt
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
    'intro', (select jsonb_build_object('slot', slot, 'coins', coins, 'at', created_at) from public.sd_intro where member_id = uid),
    'promos', coalesce((select jsonb_agg(jsonb_build_object('code', code, 'coins', coins, 'at', created_at) order by created_at) from public.sd_promo_redemptions where member_id = uid), '[]'::jsonb));
end $$;

revoke execute on function public.sd_intro_left() from public;
grant execute on function public.sd_intro_left() to anon, authenticated;
revoke execute on function public.sd_intro_admin(), public.sd_intro_save(int, int, boolean), public.sd_claim_phone_bonus(), public.sd_me() from public, anon;
grant execute on function public.sd_intro_admin(), public.sd_intro_save(int, int, boolean), public.sd_claim_phone_bonus(), public.sd_me() to authenticated;
