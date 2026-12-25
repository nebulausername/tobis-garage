-- §94 Phase 3 · Neukunden-Weg als reine Tageszähler (Migration „sd_fn_funnel_counters“).
-- Kein Personenbezug: keine Nutzer-ID, keine IP, keine Geräte-Kennung – nur Tag, Ereignisname, Anzahl.
-- Tabelle ohne direkten Zugriff (RLS an, keine Policies); schreiben nur über sd_fn_hit, lesen nur Inhaber-Konto.
create table if not exists public.sd_fn (
  day date not null,
  ev text not null,
  n integer not null default 0,
  primary key (day, ev)
);
alter table public.sd_fn enable row level security;
revoke all on public.sd_fn from anon, authenticated;

-- +1 für ein erlaubtes Ereignis am heutigen Tag (Berliner Zeit); Unbekanntes wird still ignoriert.
-- Obergrenze je Tag und Ereignis gegen Spam-Aufblähen.
create or replace function public.sd_fn_hit(p_ev text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_ev is null or p_ev not in ('spl_seen', 'gate_seen', 'gate_cta', 'gate_login', 'reg_open', 'reg_submit', 'sms_ok', 'reg_done', 'cele_qr', 'first_stamp', 'guest_browse', 'pwa_offer', 'pwa_tap', 'pwa_ok', 'pwa_hide') then
    return;
  end if;
  insert into public.sd_fn (day, ev, n) values ((now() at time zone 'Europe/Berlin')::date, p_ev, 1)
    on conflict (day, ev) do update set n = public.sd_fn.n + 1 where public.sd_fn.n < 100000;
end $$;

-- nur Inhaber-Konto: Zähler der letzten p_days Tage (1–365)
create or replace function public.sd_fn_admin(p_days integer default 30)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare d integer := least(greatest(coalesce(p_days, 30), 1), 365);
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  return jsonb_build_object('days', d, 'rows', coalesce((
    select jsonb_agg(jsonb_build_object('d', day, 'e', ev, 'n', n) order by day, ev)
    from public.sd_fn where day > (now() at time zone 'Europe/Berlin')::date - d), '[]'::jsonb));
end $$;

revoke execute on function public.sd_fn_hit(text), public.sd_fn_admin(integer) from public;
grant execute on function public.sd_fn_hit(text) to anon, authenticated;
grant execute on function public.sd_fn_admin(integer) to authenticated;
