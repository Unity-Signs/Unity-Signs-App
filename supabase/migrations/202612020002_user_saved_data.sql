-- Données personnelles facultatives : chaque compte ne voit que ses propres lignes.
create table if not exists public.saved_translations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  transcript text not null,
  source_language text not null default 'LSF',
  target_language text not null default 'fr',
  created_at timestamptz not null default now()
);
create index if not exists saved_translations_user_created_idx on public.saved_translations (user_id, created_at desc);
alter table public.saved_translations enable row level security;
create policy "Users can read their own saved translations" on public.saved_translations for select using (auth.uid() = user_id);
create policy "Users can save their own translations" on public.saved_translations for insert with check (auth.uid() = user_id);
create policy "Users can delete their own saved translations" on public.saved_translations for delete using (auth.uid() = user_id);

create table if not exists public.learning_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null,
  completed boolean not null default false,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);
create index if not exists learning_progress_user_idx on public.learning_progress (user_id);
alter table public.learning_progress enable row level security;
create policy "Users can read their own learning progress" on public.learning_progress for select using (auth.uid() = user_id);
create policy "Users can create their own learning progress" on public.learning_progress for insert with check (auth.uid() = user_id);
create policy "Users can update their own learning progress" on public.learning_progress for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users can delete their own learning progress" on public.learning_progress for delete using (auth.uid() = user_id);
