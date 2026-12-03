alter table public.flashcards
  add column if not exists review_stage text
  check (review_stage in ('learning', 'relearning'));
