// Sömmerda Drinks · Send-SMS-Hook (Supabase Auth → diese Funktion → Twilio)
// Bot-Schutz auf dem Server: nur signierte Aufrufe von Supabase Auth (Standard Webhooks),
// Länder-Freigabe und Limits pro Konto / Nummer / Tag über public.sd_sms_allow().
// SMS-Text mit WebOTP-Zeile, damit Android den Code automatisch einsetzt.
// Secrets (Edge Functions → Secrets): SEND_SMS_HOOK_SECRET (v1,whsec_…), TWILIO_ACCOUNT_SID,
// TWILIO_AUTH_TOKEN und TWILIO_MESSAGING_SERVICE_SID oder TWILIO_FROM.
const env = (k: string) => Deno.env.get(k) ?? '';
const ORIGIN_HOST = 'tobis-garage.vercel.app';
const MSG: Record<string, [number, string]> = {
  phone_invalid: [400, 'Die Nummer sieht nicht gültig aus.'],
  country_blocked: [403, 'SMS gehen nur an Nummern aus DE, AT, CH, PL, TR und NL.'],
  user_burst: [429, 'Zu viele Codes in kurzer Zeit. Warte 15 Minuten.'],
  user_day: [429, 'Heute wurden schon genug Codes geschickt. Versuch es morgen wieder.'],
  phone_day: [429, 'An diese Nummer gingen heute schon genug Codes.'],
  global_day: [429, 'Der SMS-Versand ist für heute ausgelastet. Versuch es morgen wieder.'],
  user_blocked: [429, 'Zu viele Versuche. Bitte in einer Stunde nochmal.'],
};
const err = (code: number, message: string) =>
  new Response(JSON.stringify({ error: { http_code: code, message } }), { status: code, headers: { 'Content-Type': 'application/json' } });
const b64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const eq = (a: string, b: string) => { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; };

async function verify(req: Request, body: string): Promise<boolean> {
  const secret = env('SEND_SMS_HOOK_SECRET').replace(/^v1,/, '').replace(/^whsec_/, '');
  const id = req.headers.get('webhook-id'), ts = req.headers.get('webhook-timestamp'), sig = req.headers.get('webhook-signature');
  if (!secret || !id || !ts || !sig) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const key = await crypto.subtle.importKey('raw', b64(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${id}.${ts}.${body}`)));
  const want = btoa(String.fromCharCode(...mac));
  return sig.split(' ').some((s) => eq(s.replace(/^v1,/, ''), want));
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return err(405, 'method');
  const body = await req.text();
  if (!(await verify(req, body))) return err(401, 'Ungültige Signatur');
  let p: { user?: { id?: string; phone?: string; phone_change?: string }; sms?: { otp?: string } };
  try { p = JSON.parse(body); } catch { return err(400, 'payload'); }
  const uid = p.user?.id ?? null, otp = String(p.sms?.otp ?? '');
  const phone = '+' + String(p.user?.phone_change || p.user?.phone || '').replace(/\D/g, '');
  if (!/^\d{4,10}$/.test(otp) || phone.length < 9) return err(400, 'Die Nummer sieht nicht gültig aus.');

  const g = await fetch(env('SUPABASE_URL') + '/rest/v1/rpc/sd_sms_allow', {
    method: 'POST',
    headers: { apikey: env('SUPABASE_SERVICE_ROLE_KEY'), Authorization: 'Bearer ' + env('SUPABASE_SERVICE_ROLE_KEY'), 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_uid: uid, p_phone: phone }),
  });
  if (!g.ok) return err(500, 'SMS-Wächter nicht erreichbar.');
  const allow = await g.json();
  if (!allow.ok) { const [c, m] = MSG[allow.reason] ?? [429, 'SMS gerade nicht möglich.']; return err(c, m); }

  const sid = env('TWILIO_ACCOUNT_SID'), tok = env('TWILIO_AUTH_TOKEN'), svc = env('TWILIO_MESSAGING_SERVICE_SID'), from = env('TWILIO_FROM');
  if (!sid || !tok || (!svc && !from)) return err(500, 'SMS-Versand ist noch nicht eingerichtet.');
  const form = new URLSearchParams({ To: phone, Body: `${otp} ist dein Sömmerda-Drinks-Code. Gültig 10 Minuten. Nicht weitergeben.\n\n@${ORIGIN_HOST} #${otp}` });
  if (svc) form.set('MessagingServiceSid', svc); else form.set('From', from);
  const t = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST', headers: { Authorization: 'Basic ' + btoa(`${sid}:${tok}`), 'Content-Type': 'application/x-www-form-urlencoded' }, body: form,
  });
  if (!t.ok) { console.error('twilio', t.status, (await t.text()).slice(0, 300)); return err(502, 'Die SMS konnte nicht verschickt werden. Prüf die Nummer.'); }
  return new Response('{}', { status: 200, headers: { 'Content-Type': 'application/json' } });
});
