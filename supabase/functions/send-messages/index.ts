import "jsr:@supabase/functions-js/edge-runtime.d.ts";

// Versendet vorbereitete Nachrichten (Tabelle messages, Status 'queued'). Nur für Admins.
// Optionale Secrets: RESEND_API_KEY + MAIL_FROM (E-Mail), TWILIO_SID + TWILIO_TOKEN + TWILIO_FROM (SMS).
// Ohne Secrets bleibt alles 'queued' und das Dashboard bietet den manuellen Versand an.
const URL_ = Deno.env.get("SUPABASE_URL")!;
const SRK = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const ANON = Deno.env.get("SUPABASE_ANON_KEY")!;
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });
const svc = { apikey: SRK, Authorization: `Bearer ${SRK}`, "Content-Type": "application/json" };

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });
  const auth = req.headers.get("Authorization") ?? "";
  const chk = await fetch(`${URL_}/rest/v1/rpc/is_admin`, {
    method: "POST",
    headers: { apikey: ANON, Authorization: auth, "Content-Type": "application/json" },
    body: "{}",
  });
  if (!chk.ok || (await chk.json()) !== true) return json({ error: "forbidden" }, 403);

  const body = await req.json().catch(() => ({}));
  const ids: string[] | null = Array.isArray(body.ids) ? body.ids.filter((x: unknown) => typeof x === "string") : null;

  const RESEND = Deno.env.get("RESEND_API_KEY"), FROM = Deno.env.get("MAIL_FROM");
  const TSID = Deno.env.get("TWILIO_SID"), TTOK = Deno.env.get("TWILIO_TOKEN"), TFROM = Deno.env.get("TWILIO_FROM");
  const configured = { email: !!(RESEND && FROM), sms: !!(TSID && TTOK && TFROM) };

  let q = `${URL_}/rest/v1/messages?status=eq.queued&order=created_at.asc&limit=50`;
  if (ids && ids.length) q += `&id=in.(${ids.map(encodeURIComponent).join(",")})`;
  const rows: any[] = await (await fetch(q, { headers: svc })).json();

  let sent = 0, failed = 0, pending = 0;
  for (const m of rows) {
    let ok: boolean | null = null, err = "";
    try {
      if (m.channel === "email" && configured.email) {
        const r = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: `Bearer ${RESEND}`, "Content-Type": "application/json" },
          body: JSON.stringify({ from: FROM, to: [m.to_address], subject: m.subject ?? "Vape am Dom", text: m.body }),
        });
        ok = r.ok; if (!r.ok) err = (await r.text()).slice(0, 300);
      } else if (m.channel === "sms" && configured.sms) {
        const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TSID}/Messages.json`, {
          method: "POST",
          headers: { Authorization: "Basic " + btoa(`${TSID}:${TTOK}`), "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({ To: m.to_address, From: TFROM!, Body: m.body }),
        });
        ok = r.ok; if (!r.ok) err = (await r.text()).slice(0, 300);
      }
    } catch (e) { ok = false; err = String(e).slice(0, 300); }
    if (ok === null) { pending++; continue; }
    await fetch(`${URL_}/rest/v1/messages?id=eq.${m.id}`, {
      method: "PATCH", headers: svc,
      body: JSON.stringify(ok ? { status: "sent", sent_at: new Date().toISOString(), error: null } : { status: "error", error: err }),
    });
    if (ok) sent++; else failed++;
  }
  return json({ configured, sent, failed, pending });
});
