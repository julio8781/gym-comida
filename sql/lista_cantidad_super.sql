-- ============================================================
-- PASTANAGA · lista de la compra: cantidad y supermercado
-- Añade 2 columnas a pastanaga_lista; lo que ya hay queda con
-- cantidad 1 y súper Mercadona. Se puede repetir sin problema.
-- Se pega en Supabase → SQL Editor → Run.
-- ============================================================
alter table public.pastanaga_lista
  add column if not exists cantidad int  not null default 1 check (cantidad between 1 and 99),
  add column if not exists super    text not null default 'Mercadona';
