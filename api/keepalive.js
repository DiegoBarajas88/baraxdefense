import { getSupabase } from "../lib/supabase.js";

// Keep-alive de Supabase: el proyecto BaraxDefense es del plan Free y Supabase
// lo pausa si no ve actividad suficiente en 7 días. Una lectura diaria de 1 fila
// no bastó (aviso del 2026-11-30 con el cron funcionando), así que cada llamada
// ESCRIBE en public.keepalive (1 fila, ver supabase/keepalive.sql) y además lee
// 1 fila de opportunities. La llaman el cron diario de Vercel (vercel.json) y el
// workflow de GitHub Actions cada 6 horas (.github/workflows/supabase-keepalive.yml).
// Si CRON_SECRET está definido en Vercel, solo responde a quien envíe
// "Authorization: Bearer <CRON_SECRET>". No devuelve datos.
const FUENTES = new Set(["vercel-cron", "github-actions", "manual"]);

export default async function handler(req, res) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.authorization !== `Bearer ${secret}`) {
    res.status(401).json({ ok: false });
    return;
  }

  const ua = String(req.headers["user-agent"] || "");
  const pedida = String(req.query?.source || "");
  const source = ua.startsWith("vercel-cron") ? "vercel-cron" : FUENTES.has(pedida) ? pedida : "manual";

  const supabase = getSupabase();
  const { error: writeError } = await supabase
    .from("keepalive")
    .upsert({ id: 1, pinged_at: new Date().toISOString(), source });
  if (writeError) {
    res.status(500).json({ ok: false, error: writeError.message });
    return;
  }

  const { error } = await supabase.from("opportunities").select("id").limit(1);
  if (error) {
    res.status(500).json({ ok: false, error: error.message });
    return;
  }
  res.status(200).json({ ok: true, source, at: new Date().toISOString() });
}
