-- ============================================================
-- PASTANAGA · sugerencias (ideas para mejorar la app)
-- Tabla NUEVA: no toca ninguna de las que ya existen.
-- Los dos veis las de los dos y podéis marcarlas como hechas;
-- cada uno solo borra las suyas.
-- Se pega en Supabase → SQL Editor → Run (se puede repetir).
-- ============================================================
create table if not exists public.pastanaga_sugerencias (
  id        bigint generated always as identity primary key,
  user_id   uuid not null references auth.users(id) on delete cascade,
  texto     text not null check (length(texto) between 1 and 1000),
  hecha     boolean not null default false,
  creado    timestamptz not null default now()
);

alter table public.pastanaga_sugerencias enable row level security;

drop policy if exists "sugerencias: ver todas" on public.pastanaga_sugerencias;
create policy "sugerencias: ver todas"
  on public.pastanaga_sugerencias for select
  to authenticated using (true);

drop policy if exists "sugerencias: crear las mias" on public.pastanaga_sugerencias;
create policy "sugerencias: crear las mias"
  on public.pastanaga_sugerencias for insert
  to authenticated with check (auth.uid() = user_id);

drop policy if exists "sugerencias: marcar hechas" on public.pastanaga_sugerencias;
create policy "sugerencias: marcar hechas"
  on public.pastanaga_sugerencias for update
  to authenticated using (true) with check (true);

drop policy if exists "sugerencias: borrar las mias" on public.pastanaga_sugerencias;
create policy "sugerencias: borrar las mias"
  on public.pastanaga_sugerencias for delete
  to authenticated using (auth.uid() = user_id);
