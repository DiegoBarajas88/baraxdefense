# Supabase: que no pausen BaraxDefense

- Proyecto: **BaraxDefense**, `ref kxkyjdcmlbznifcijidq`, plan **Free**.
- Supabase pausa un proyecto Free tras **7 días sin actividad** y deja restaurarlo solo durante **90 días**.
  El 2026-11-03 llegó el aviso a contacto@diegobarajas.com.
- El sitio solo consulta la base cuando alguien entra a `/oportunidades` con usuario; si nadie entra en 7 días, se pausa.

## Keep-alive
- `api/keepalive.js` **escribe** en `public.keepalive` (una sola fila: `pinged_at`, `source`) y lee 1 fila de
  `opportunities`. No devuelve datos. La tabla está en `supabase/keepalive.sql` (creada en producción el 2026-12-01).
- Dos llamadores:
  - `vercel.json` → `crons`: **una vez al día** a las 09:17 UTC (Vercel Hobby lo corre dentro de esa hora; el
    2026-12-01 llegó a las 09:37 UTC). Hobby no permite más de un cron al día.
  - `.github/workflows/supabase-keepalive.yml`: **cada 6 horas** (y a mano con *Run workflow*).
- Por qué los dos: el 2026-11-30 llegó otro aviso de pausa aunque el cron diario funcionaba; una lectura diaria
  de 1 fila no le bastó a Supabase.
- GitHub apaga los workflows programados de un repo público tras **60 días sin cambios** en el repo y avisa por
  correo; si pasa, entrar a Actions → *Supabase keep-alive* → **Enable workflow**.
- Protección opcional: crear `CRON_SECRET` (texto aleatorio largo) en Vercel (Production) **y** como secreto del
  repo en GitHub (Settings → Secrets → Actions) con el mismo valor. Vercel Cron lo envía solo; el workflow lo
  manda en `Authorization`. Sin la variable el endpoint queda abierto (solo responde `ok`).
- Verificar: `select * from public.keepalive;` en el SQL Editor muestra la última llamada y quién la hizo
  (`vercel-cron`, `github-actions` o `manual`).

## Si ya lo pausaron
Entrar a https://supabase.com/dashboard/project/kxkyjdcmlbznifcijidq y pulsar **Restore project**.

## Alternativa definitiva
Plan Pro (USD 25/mes por organización) en Organization → Billing: sin pausas y con copias diarias.
