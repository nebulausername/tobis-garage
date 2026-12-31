-- §107 Challenges: niedrigere Gutscheine und Freischaltung je Challenge. Migration „sd_dreh_freischaltung“.
-- Stempel und gültige Einladungen (Freund hat mit Code eingekauft) meldet die App – das Personal prüft an der Theke.
-- Angemeldete Freunde zählt der Server selbst (sd_ref).
alter table public.sd_dreh_cfg
  add column if not exists min_stamps int not null default 1,
  add column if not exists min_inv int not null default 1,
  add column if not exists min_reg int not null default 5;
alter table public.sd_dreh add column if not exists app_inv int not null default 0 check (app_inv between 0 and 200);

update public.sd_dreh_cfg c set werte_v = v.wv, werte_o = array[100, 200, 300], min_stamps = v.s, min_inv = v.i, min_reg = v.r
from (values ('duell', array[200, 300, 500], 1, 1, 5), ('box', array[300, 400, 600], 2, 1, 5),
             ('chip', array[300, 500, 800], 3, 2, 10), ('fisch', array[400, 700, 1000], 5, 3, 10)) v(fmt, wv, s, i, r)
where c.fmt = v.fmt;

-- statt genau 3 jetzt 1 bis 3 Wünsche: am Anfang ist erst eine Challenge frei
alter table public.sd_dreh drop constraint if exists sd_dreh_prios_check;
alter table public.sd_dreh add constraint sd_dreh_prios_check check (array_length(prios, 1) between 1 and 3);
create or replace function public.sd_dreh_prioscheck(p_prios text[])
returns text language plpgsql stable security definer set search_path = public as $$
declare n int := coalesce(array_length(p_prios, 1), 0);
begin
  if n < 1 or n > 3 or (select count(distinct x) from unnest(p_prios) x) <> n then return 'Bitte 1 bis 3 verschiedene Challenges wählen.'; end if;
  if (select count(*) from unnest(p_prios) x join public.sd_dreh_cfg c on c.fmt = x and c.active) <> n then return 'Eine Challenge gibt es gerade nicht.'; end if;
  return null;
end $$;

-- einer der Wege reicht; 0 = Weg aus. Gibt null (frei) oder den Grund zurück
create or replace function public.sd_dreh_freicheck(p_uid uuid, p_prios text[], p_stamps int, p_cards int, p_inv int)
returns text language plpgsql stable security definer set search_path = public as $$
declare reg int := (select count(*) from public.sd_ref where inviter = p_uid);
begin
  if exists (select 1 from public.sd_dreh_cfg c where c.fmt = any(p_prios) and not (
       (c.min_stamps > 0 and (p_stamps >= c.min_stamps or p_cards >= 1))
    or (c.min_inv > 0 and p_inv >= c.min_inv)
    or (c.min_reg > 0 and reg >= c.min_reg))) then
    return 'Eine der Challenges ist bei dir noch gesperrt. Es fehlen Stempel oder Einladungen.';
  end if;
  return null;
end $$;

create or replace function public.sd_dreh_request(p_day date, p_prios text[], p_film boolean, p_stufe integer, p_mit text, p_stamps integer, p_cards integer, p_inv integer)
returns jsonb language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); e text; nid uuid; s int := least(greatest(coalesce(p_stamps, 0), 0), 12); cd int := least(greatest(coalesce(p_cards, 0), 0), 200); iv int := least(greatest(coalesce(p_inv, 0), 0), 200);
begin
  if uid is null or not exists (select 1 from public.sd_members where id = uid) then return jsonb_build_object('ok', false, 'reason', 'Bitte melde dich an.'); end if;
  if exists (select 1 from public.sd_dreh_block where member_id = uid) then return jsonb_build_object('ok', false, 'reason', 'Du bist für Drehtage gesperrt (3× abgesagt oder nicht gekommen).'); end if;
  e := public.sd_dreh_prioscheck(p_prios); if e is not null then return jsonb_build_object('ok', false, 'reason', e); end if;
  e := public.sd_dreh_freicheck(uid, p_prios, s, cd, iv); if e is not null then return jsonb_build_object('ok', false, 'reason', e); end if;
  e := public.sd_dreh_daycheck(p_day); if e is not null then return jsonb_build_object('ok', false, 'reason', e); end if;
  if p_stufe is null or p_stufe not between 0 and 2 then return jsonb_build_object('ok', false, 'reason', 'Bitte eine Gewinnstufe wählen.'); end if;
  if exists (select 1 from public.sd_dreh where member_id = uid and day = p_day and status in ('angefragt','zugesagt','warteliste','neu_waehlen')) then return jsonb_build_object('ok', false, 'reason', 'Für diesen Freitag hast du schon eine Anfrage.'); end if;
  if (select count(*) from public.sd_dreh where member_id = uid and status in ('angefragt','zugesagt','warteliste','neu_waehlen') and day >= public.sd_dreh_today()) >= 2 then return jsonb_build_object('ok', false, 'reason', 'Du hast schon 2 offene Anfragen.'); end if;
  insert into public.sd_dreh(member_id, day, prios, film, stufe, mit, app_stamps, app_cards, app_inv)
    values (uid, p_day, p_prios, coalesce(p_film, false), p_stufe, nullif(trim(p_mit), ''), s, cd, iv) returning id into nid;
  return jsonb_build_object('ok', true, 'id', nid, 'status', 'angefragt', 'treue', public.sd_dreh_treue(uid, s, cd));
end $$;
-- ältere App-Version (ohne Einladungen): gleiche Prüfung
create or replace function public.sd_dreh_request(p_day date, p_prios text[], p_film boolean, p_stufe integer, p_mit text, p_stamps integer, p_cards integer)
returns jsonb language sql security definer set search_path = public as $$
  select public.sd_dreh_request(p_day, p_prios, p_film, p_stufe, p_mit, p_stamps, p_cards, 0) $$;

create or replace function public.sd_dreh_repick(p_id uuid, p_prios text[], p_day date)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r public.sd_dreh; e text;
begin
  select * into r from public.sd_dreh where id = p_id and member_id = auth.uid() for update;
  if not found then return jsonb_build_object('ok', false, 'reason', 'Anfrage nicht gefunden.'); end if;
  if r.status not in ('angefragt','warteliste','neu_waehlen') then return jsonb_build_object('ok', false, 'reason', 'Diese Anfrage kann nicht mehr geändert werden.'); end if;
  e := public.sd_dreh_prioscheck(p_prios); if e is not null then return jsonb_build_object('ok', false, 'reason', e); end if;
  e := public.sd_dreh_freicheck(r.member_id, p_prios, r.app_stamps, r.app_cards, r.app_inv); if e is not null then return jsonb_build_object('ok', false, 'reason', e); end if;
  e := public.sd_dreh_daycheck(coalesce(p_day, r.day)); if e is not null then return jsonb_build_object('ok', false, 'reason', e); end if;
  if coalesce(p_day, r.day) <> r.day and exists (select 1 from public.sd_dreh where member_id = auth.uid() and day = p_day and id <> p_id and status in ('angefragt','zugesagt','warteliste','neu_waehlen')) then return jsonb_build_object('ok', false, 'reason', 'Für diesen Freitag hast du schon eine Anfrage.'); end if;
  update public.sd_dreh set prios = p_prios, day = coalesce(p_day, r.day), fmt = null, wert = 0, status = 'angefragt', updated_at = now() where id = p_id;
  return jsonb_build_object('ok', true);
end $$;

revoke execute on function public.sd_dreh_prioscheck(text[]), public.sd_dreh_freicheck(uuid, text[], int, int, int),
  public.sd_dreh_request(date, text[], boolean, integer, text, integer, integer, integer) from public, anon, authenticated;
grant execute on function public.sd_dreh_request(date, text[], boolean, integer, text, integer, integer, integer) to authenticated;
