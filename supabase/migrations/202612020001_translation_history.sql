-- Unity Signs: historisation privée par session anonyme signée côté serveur.
-- Exécuter dans Supabase SQL Editor. La clé service_role ne doit jamais être exposée au navigateur.

create table if not exists public.translation_history (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  source_language text not null,
  target_language text not null,
  transcript text not null check (char_length(transcript) <= 2000),
  created_at timestamptz not null default now()
);

create index if not exists translation_history_session_created_idx
  on public.translation_history (session_id, created_at desc);

alter table public.translation_history enable row level security;

-- Aucun accès direct anon/authenticated : seul le backend Next.js utilise la clé service_role,
-- après vérification d'un cookie de session signé. Ne pas ajouter de policy publique.
