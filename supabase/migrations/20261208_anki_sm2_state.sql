-- Migration: 20261208_anki_sm2_state.sql
-- Descrição: Adiciona colunas explícitas de estado e degrau do algoritmo Anki SM-2 em flashcards

-- 1. Adicionar colunas state e step_index em public.flashcards
alter table public.flashcards
  add column if not exists state text not null default 'new'
    check (state in ('new', 'learning', 'review', 'relearning')),
  add column if not exists step_index integer not null default 0
    check (step_index >= 0);

-- 2. Backfill determinístico para cartões já existentes que ainda estejam marcados como 'new'
update public.flashcards
set
  state = case
    when interval = 0 then 'learning'
    when last_reviewed is not null
      and lapses > 0
      and extract(epoch from (next_review - last_reviewed)) between 540 and 660
      then 'relearning'
    else 'review'
  end,
  step_index = 0
where state = 'new'
  and (last_reviewed is not null or repetitions > 0 or lapses > 0);

-- 3. Índice composto para consultas de fila por estado e vencimento
create index if not exists idx_flashcards_user_state_next_review
  on public.flashcards(user_id, state, next_review);

-- 4. Recarregar schema cache do PostgREST no Supabase
notify pgrst, 'reload schema';
