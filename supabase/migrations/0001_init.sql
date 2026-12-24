-- Schéma initial de l'app Guitare : tables, sécurité RLS, updated_at automatique.
-- À coller une seule fois dans Supabase > SQL Editor, puis « Run ».

-- Morceaux : en cours d'apprentissage OU connus (bibliothèque)
create table public.songs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title       text not null check (char_length(trim(title)) > 0),
  artist      text,
  links       text[] not null default '{}',   -- URLs (Songsterr, YouTube, autre)
  tags        text[] not null default '{}',   -- en minuscules
  status      text not null default 'learning' check (status in ('learning', 'known')),
  learned_at  timestamptz,                     -- rempli quand status passe à 'known'
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index songs_user_status_idx on public.songs (user_id, status);
create index songs_tags_idx on public.songs using gin (tags);

-- Historique de pratique : une ligne par morceau joué et par jour
create table public.practice_log (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users(id) on delete cascade,
  song_id    uuid not null references public.songs(id) on delete cascade,
  played_on  date not null,
  created_at timestamptz not null default now(),
  unique (user_id, song_id, played_on)
);

-- Tirage du jour : mémorisé pour rester stable toute la journée
create table public.daily_picks (
  user_id   uuid not null default auth.uid() references auth.users(id) on delete cascade,
  day       date not null,
  position  smallint not null check (position between 1 and 2),
  song_id   uuid not null references public.songs(id) on delete cascade,
  primary key (user_id, day, position),
  unique (user_id, day, song_id)
);

-- Notes libres : une seule ligne par utilisateur
create table public.notes (
  user_id    uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  content    text not null default '',
  updated_at timestamptz not null default now()
);

-- Sécurité au niveau des lignes (RLS) : chacun ne voit et ne modifie que ses lignes
alter table public.songs        enable row level security;
alter table public.practice_log enable row level security;
alter table public.daily_picks  enable row level security;
alter table public.notes        enable row level security;

create policy "own rows" on public.songs
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows" on public.practice_log
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows" on public.daily_picks
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "own rows" on public.notes
  for all to authenticated
  using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

-- updated_at automatique
create or replace function public.set_updated_at() returns trigger
language plpgsql set search_path = '' as $$ begin new.updated_at = now(); return new; end $$;
create trigger songs_updated_at before update on public.songs
  for each row execute function public.set_updated_at();
create trigger notes_updated_at before update on public.notes
  for each row execute function public.set_updated_at();
