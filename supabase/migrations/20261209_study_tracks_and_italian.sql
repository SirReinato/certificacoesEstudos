-- Migration: 20261209_study_tracks_and_italian.sql
-- Descrição: Isola trilhas de estudo (AI-200, AI-103, ITALIANO) e adiciona suporte a formato cloze, nível CEFR e metadados linguísticos

-- 1. Contents: trilha de estudo e nível CEFR opcional
alter table public.contents
  add column if not exists study_track text not null default 'AI-200'
    check (study_track in ('AI-200', 'AI-103', 'ITALIANO')),
  add column if not exists cefr_level text
    check (cefr_level in ('A0', 'A1', 'A2', 'B1', 'B2'));

create index if not exists idx_contents_user_track_created
  on public.contents(user_id, study_track, created_at desc);

-- 2. Flashcards: trilha de estudo, formato 'cloze' e language_meta
alter table public.flashcards
  add column if not exists study_track text not null default 'AI-200'
    check (study_track in ('AI-200', 'AI-103', 'ITALIANO')),
  add column if not exists language_meta jsonb;

do $$
declare
  r record;
begin
  for r in
    select c.conname
    from pg_constraint c
    join pg_class t on t.oid = c.conrelid
    join pg_namespace n on n.oid = t.relnamespace
    where n.nspname = 'public'
      and t.relname = 'flashcards'
      and c.contype = 'c'
      and pg_get_constraintdef(c.oid) ilike '%format%'
  loop
    execute format('alter table public.flashcards drop constraint %I', r.conname);
  end loop;
end $$;

alter table public.flashcards
  add constraint flashcards_format_check
    check (format in ('flip', 'multiple-choice', 'cloze'));

create index if not exists idx_flashcards_user_track_state_next_review
  on public.flashcards(user_id, study_track, state, next_review);

-- 3. Study Sessions: trilha de estudo
alter table public.study_sessions
  add column if not exists study_track text not null default 'AI-200'
    check (study_track in ('AI-200', 'AI-103', 'ITALIANO'));

create index if not exists idx_study_sessions_user_track_started_at
  on public.study_sessions(user_id, study_track, started_at desc);

-- 4. Backfill idempotente para conteúdos, flashcards e sessões existentes
update public.contents
set study_track = 'AI-103'
where study_track = 'AI-200'
  and (
    title ~* 'ai[\s-]?103'
    or exists (
      select 1
      from unnest(tags) as t
      where lower(t) ~ 'ai[\s-]?103'
    )
  );

update public.contents
set study_track = 'ITALIANO'
where study_track = 'AI-200'
  and (
    title ~* '\mitaliano\M'
    or exists (
      select 1
      from unnest(tags) as t
      where lower(t) in ('italiano', 'italian', 'it-it')
    )
  );

update public.flashcards f
set study_track = c.study_track
from public.contents c
where f.content_id = c.id
  and f.study_track is distinct from c.study_track;

update public.study_sessions s
set study_track = c.study_track
from public.contents c
where (
    s.content_id = c.id
    or (
      s.content_id is null
      and array_length(s.content_ids, 1) > 0
      and s.content_ids[1] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      and s.content_ids[1]::uuid = c.id
    )
  )
  and s.study_track is distinct from c.study_track;

-- 5. Recarregar schema cache do PostgREST no Supabase
notify pgrst, 'reload schema';
