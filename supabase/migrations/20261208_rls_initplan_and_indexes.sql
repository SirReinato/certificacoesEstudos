-- Migration: 20261208_rls_initplan_and_indexes.sql
-- Descrição: Otimiza políticas RLS com (select auth.uid()) e cria índices faltantes em study_sessions

-- 1. Otimizar RLS policies (evita reavaliação de auth.uid() por linha)
drop policy if exists "Users view own profile" on public.profiles;
create policy "Users view own profile" on public.profiles
  for select using ((select auth.uid()) = id);

drop policy if exists "Users update own profile" on public.profiles;
create policy "Users update own profile" on public.profiles
  for update using ((select auth.uid()) = id);

drop policy if exists "Users manage own contents" on public.contents;
create policy "Users manage own contents" on public.contents
  for all using ((select auth.uid()) = user_id);

drop policy if exists "Users manage own flashcards" on public.flashcards;
create policy "Users manage own flashcards" on public.flashcards
  for all using ((select auth.uid()) = user_id);

drop policy if exists "Users manage own sessions" on public.study_sessions;
create policy "Users manage own sessions" on public.study_sessions
  for all using ((select auth.uid()) = user_id);

drop policy if exists "Users manage own settings" on public.settings;
create policy "Users manage own settings" on public.settings
  for all using ((select auth.uid()) = user_id);

-- 2. Índices de cobertura para FKs e ordenação de sessões de estudo
create index if not exists idx_study_sessions_user_started_at
  on public.study_sessions(user_id, started_at desc);

create index if not exists idx_study_sessions_content_id
  on public.study_sessions(content_id);

-- 3. Recarregar schema cache do PostgREST
notify pgrst, 'reload schema';
