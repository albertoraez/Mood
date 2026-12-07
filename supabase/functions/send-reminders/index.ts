// Envía el recordatorio diario de Mood por notificación push.
// - Llamada desde pg_cron cada 5 minutos con la cabecera x-cron-secret: avisa a quien le toque.
// - Llamada desde la app con la sesión del usuario: le envía una notificación de prueba.
// - Cuando abre el MoodRecap (fechas en app_config), avisa una vez a quien tenga al menos 60 días apuntados.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import webpush from "npm:web-push@3.6.7";

const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-cron-secret" };

// Frases: {n} = nombre, {a} = a/o/e según el trato
const FRASES: [string, string][] = [
  ["¿Qué tal hoy, {n}?", "Cuéntame cómo te has sentido."],
  ["¿Cómo te has sentido hoy?", "Un minuto para ponerle nombre a tu día."],
  ["{n}, ¿cómo ha ido el día?", "¿Más bien genial, normal o de los que mejor olvidar?"],
  ["Pausa de un minuto", "¿Qué emoción se ha llevado hoy el protagonismo?"],
  ["¿Con quién has estado hoy?", "Apunta cómo te has sentido y con quién."],
  ["Hoy también cuenta", "Hasta los días normales merecen su sitio."],
  ["Antes de que acabe el día…", "¿Cómo te has sentido hoy, {n}?"],
  ["¿Cómo está tu cabeza hoy?", "¿Y tu cuerpo? ¿Cansad{a}, bien…? Cuéntalo."],
  ["¿Ha sido un día de los buenos?", "O de los regulares. Todo vale."],
  ["Revisión del día", "¿Feliz, tranquil{a}, rar{a}…? Elige lo que encaje."],
  ["Hola, {n} 👋", "¿Qué tal te ha tratado el día?"],
  ["¿Cómo ha sido hoy?", "Si ha sido raro, también se apunta."],
  ["Un minuto para ti", "¿Cómo te has sentido hoy? Apúntalo antes de dormir."],
  ["¿Qué te llevas de hoy?", "Una emoción, una persona, una nota. Lo que quieras."],
  ["¿Hoy te has sentido querid{a}?", "¿O más bien estresad{a}? Cuéntamelo en un minuto."],
];
function frase(name: string, gen: string) {
  const [t, b] = FRASES[Math.floor(Math.random() * FRASES.length)];
  const end = ({ f: "a", m: "o", n: "e" } as Record<string, string>)[gen] ?? "a";
  const fix = (s: string) => {
    s = s.replaceAll("{a}", end);
    s = name ? s.replaceAll("{n}", name) : s.replace(/^\{n\}, /, "").replace(/,? ?\{n\}/g, "");
    return s.trim();
  };
  const title = fix(t);
  return { title: title.replace(/^(¿?)(\p{L})/u, (_m, q, l) => q + l.toUpperCase()), body: fix(b) };
}

function localNow(tz: string) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(new Date()).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, mins: +p.hour * 60 + +p.minute };
}

async function sendTo(userId: string, payload: object) {
  const { data: subs } = await sb.from("push_subs").select("id,endpoint,p256dh,auth").eq("user_id", userId);
  let ok = 0;
  for (const s of subs ?? []) {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, JSON.stringify(payload), { TTL: 3600 * 4 });
      ok++;
    } catch (e) {
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await sb.from("push_subs").delete().eq("id", s.id); // suscripción caducada
      else console.error("push", code, (e as Error).message);
    }
  }
  return ok;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  const { data: sec } = await sb.from("app_secrets").select("name,value");
  const S = Object.fromEntries((sec ?? []).map((r) => [r.name, r.value]));
  webpush.setVapidDetails("mailto:albertoraez1998@gmail.com", S.vapid_public, S.vapid_private);
  const json = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });

  // Prueba desde la app
  const token = (req.headers.get("authorization") ?? "").replace("Bearer ", "");
  if (req.headers.get("x-cron-secret") !== S.cron_secret) {
    const { data: u } = await sb.auth.getUser(token);
    if (!u?.user) return json({ error: "no autorizado" }, 401);
    const { data: p } = await sb.from("profiles").select("name,gender").eq("id", u.user.id).maybeSingle();
    const f = frase(p?.name ?? "", p?.gender ?? "f");
    const sent = await sendTo(u.user.id, { ...f, url: "./?v=hoy" });
    return json({ sent });
  }

  // Ronda programada
  const { data: profs } = await sb.from("profiles").select("id,name,gender,remind_at,tz,last_reminded").eq("remind_on", true);
  let sent = 0;
  for (const p of profs ?? []) {
    let now; try { now = localNow(p.tz || "Europe/Madrid"); } catch { now = localNow("Europe/Madrid"); }
    const [h, m] = (p.remind_at || "22:00").split(":").map(Number), target = h * 60 + m;
    if (now.mins < target || now.mins > target + 90 || p.last_reminded === now.date) continue;
    const { count } = await sb.from("days").select("day", { count: "exact", head: true }).eq("user_id", p.id).eq("day", now.date);
    await sb.from("profiles").update({ last_reminded: now.date }).eq("id", p.id);
    if (count) continue; // ya ha rellenado hoy
    sent += await sendTo(p.id, { ...frase(p.name ?? "", p.gender ?? "f"), url: "./?v=hoy" });
  }

  // Aviso anual: «¡Ya está aquí tu MoodRecap!» — en cuanto abre (fechas en app_config, las pone la cuenta de desarrollador),
  // una sola vez, y solo a quien tiene al menos 60 días apuntados (2 meses) en el último año.
  const { data: cfg } = await sb.from("app_config").select("value").eq("key", "recap").maybeSingle();
  const rs = cfg?.value?.start ? new Date(cfg.value.start) : null, re = cfg?.value?.end ? new Date(cfg.value.end) : null;
  const nowD = new Date();
  let recap = 0;
  if (rs && re && nowD >= rs && nowD <= re) {
    const y = rs.getUTCFullYear();
    const { data: subUsers } = await sb.from("push_subs").select("user_id");
    const ids = [...new Set((subUsers ?? []).map((r) => r.user_id))];
    if (ids.length) {
      const { data: all } = await sb.from("profiles").select("id,name,recap_notified_year").in("id", ids);
      const since = new Date(nowD.getTime() - 365 * 864e5).toISOString().slice(0, 10);
      for (const p of all ?? []) {
        if (p.recap_notified_year === y) continue;
        const { count: nd } = await sb.from("days").select("day", { count: "exact", head: true }).eq("user_id", p.id).gte("day", since).neq("emos", "{}");
        if ((nd ?? 0) < 60) continue;
        await sb.from("profiles").update({ recap_notified_year: y }).eq("id", p.id);
        recap += await sendTo(p.id, {
          title: `¡Ya está aquí tu MoodRecap ${y}! 🎁`,
          body: p.name ? `${p.name}, descubre cómo ha sido tu año en emociones.` : "Descubre cómo ha sido tu año en emociones.",
          url: "./", tag: "mood-recap",
        });
      }
    }
  }
  return json({ checked: profs?.length ?? 0, sent, recap });
});
