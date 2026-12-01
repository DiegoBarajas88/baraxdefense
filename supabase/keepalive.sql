-- Tabla del keep-alive (creada en producción el 2026-12-01 desde el SQL Editor).
-- Una sola fila; RLS activo y sin políticas: solo la service role (api/keepalive.js) la toca.
create table if not exists public.keepalive (
  id int primary key default 1 check (id = 1),
  pinged_at timestamptz not null default now(),
  source text
);
alter table public.keepalive enable row level security;
insert into public.keepalive (id, source) values (1, 'setup')
  on conflict (id) do update set pinged_at = now(), source = 'setup';
