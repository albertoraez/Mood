-- Reacciones de un toque a la última emoción de un amigo (❤️ 🔥 🤗 💪 😂)
-- Una reacción por persona, amigo y día; se puede cambiar o quitar.
create table if not exists public.mood_reactions (
  from_id uuid not null references auth.users(id) on delete cascade,
  to_id   uuid not null references auth.users(id) on delete cascade,
  day     date not null,
  emoji   text not null check (emoji in ('❤️','🔥','🤗','💪','😂')),
  created_at timestamptz not null default now(),
  primary key (from_id, to_id, day)
);
alter table public.mood_reactions enable row level security;

-- Ves las reacciones que envías y las que recibes
create policy "ver mis reacciones" on public.mood_reactions
  for select using (auth.uid() = from_id or auth.uid() = to_id);
-- Solo puedes reaccionar en tu nombre
create policy "crear mis reacciones" on public.mood_reactions
  for insert with check (auth.uid() = from_id);
create policy "cambiar mis reacciones" on public.mood_reactions
  for update using (auth.uid() = from_id) with check (auth.uid() = from_id);
create policy "borrar mis reacciones" on public.mood_reactions
  for delete using (auth.uid() = from_id);

create index if not exists mood_reactions_to on public.mood_reactions (to_id, day);
