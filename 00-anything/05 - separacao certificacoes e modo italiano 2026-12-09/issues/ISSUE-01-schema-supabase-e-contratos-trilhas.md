# ISSUE-01 — Schema Supabase, Storage & Contratos TypeScript para Trilhas Isoladas

* **Título Semântico:** `feat(db): isolar trilhas de estudo (AI-200, AI-103, ITALIANO) no Supabase, storage e contratos TypeScript`
* **Fase:** 1 de 7
* **Dependências:** Nenhuma (etapa inicial)

---

## 🎯 Objetivo Funcional
Garantir que todo conteúdo, flashcard (incluindo o novo formato `cloze` e metadados linguísticos) e sessão de estudo tenha uma trilha explícita (`study_track`: `'AI-200' | 'AI-103' | 'ITALIANO'`) no banco Supabase, nos contratos TypeScript (`src/types/index.ts`) e nas consultas da camada de persistência (`src/storage/index.ts`), eliminando a mistura de filas entre certificações e preparando a base para o Italiano.

---

## 🛠️ Passo a Passo Técnico

1. **Criar Migration `supabase/migrations/20261209_study_tracks_and_italian.sql`**:
   - Adicionar `study_track text not null default 'AI-200' check (study_track in ('AI-200', 'AI-103', 'ITALIANO'))` em `public.contents`, `public.flashcards` e `public.study_sessions`.
   - Adicionar `cefr_level text check (cefr_level in ('A0', 'A1', 'A2', 'B1', 'B2'))` em `public.contents`.
   - Atualizar o check de `format` em `public.flashcards` para permitir `('flip', 'multiple-choice', 'cloze')` (removendo constraint antiga dinamicamente caso tenha nome gerado pelo Postgres).
   - Adicionar `language_meta jsonb` em `public.flashcards`.
   - Criar índices compostos:
     - `idx_contents_user_track_created` em `(user_id, study_track, created_at desc)`
     - `idx_flashcards_user_track_state_next_review` em `(user_id, study_track, state, next_review)`
     - `idx_study_sessions_user_track_started_at` em `(user_id, study_track, started_at desc)`
   - Executar backfill idempotente para conteúdos existentes (`AI-103` por tag/título e propagação para `flashcards` e `study_sessions`).
   - Finalizar com `notify pgrst, 'reload schema';`.

2. **Atualizar `src/types/index.ts`**:
   - Exportar `StudyTrackId = 'AI-200' | 'AI-103' | 'ITALIANO'` e `CefrLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2'`.
   - Exportar `ItalianParagraph`, `VocabularyItem`, `FlashcardLanguageMeta`.
   - Estender `StudyGuideSection` com campos opcionais `italianParagraphs?`, `vocabulary?`, `grammarNotes?`, `cognateTraps?`.
   - Adicionar `studyTrack: StudyTrackId` e `cefrLevel?: CefrLevel` em `Content`.
   - Estender `FlashcardFormat` para `'flip' | 'multiple-choice' | 'cloze'` e adicionar `studyTrack?: StudyTrackId` e `languageMeta?: FlashcardLanguageMeta` em `Flashcard`.
   - Adicionar `studyTrack?: StudyTrackId` em `StudySession` e `activeTrack?: StudyTrackId` em `UserSettings`.
   - Estender `AIPromptContext` para aceitar `StudyTrackId` e `cefrLevel?: CefrLevel`.

3. **Atualizar `src/storage/index.ts`**:
   - Mapear `study_track`, `cefr_level` e `language_meta` em `toContent`, `fromContent`, `toFlashcard`, `fromFlashcard`, `toSession` e `sessionService.create`.
   - Adicionar método `contentService.moveTrack(contentId: string, targetTrack: StudyTrackId)` que atualiza `contents.study_track` e `flashcards.study_track` desse conteúdo.
   - Aceitar `studyTrack?: StudyTrackId` em:
     - `contentService.getAll(studyTrack?)` e `contentService.getStats(studyTrack?)`
     - `flashcardService.getAll(studyTrack?)`, `getDue(limit?, contentId?, now?, studyTrack?)`, `getNewCards(contentId?, limit?, studyTrack?)`, `getUpcoming(contentId?, now, limit, studyTrack?)`, `getStats(contentId?, studyTrack?)`
     - `sessionService.getRecent(limit, studyTrack?)`, `getStreak(studyTrack?)`, `getTotalStats(studyTrack?)`
   - Garantir que `settingsService.get()` e `update()` suportem `targetExam` com os valores de `StudyTrackId`.

---

## ✅ Critérios de Aceitação (DoD)
- [ ] Migration SQL válida, idempotente e com `notify pgrst, 'reload schema';`.
- [ ] `src/types/index.ts` compila sem erros (`tsc -b`) e preserva compatibilidade com dados legados.
- [ ] Todos os métodos de consulta em `src/storage/index.ts` filtram por `study_track` quando `studyTrack` é informado.
- [ ] `npm run lint` e `npm run build` passam sem erros.

---

## 📋 Prompt Copiável para Execução Autônoma (Sem Linear MCP)

```markdown
Implemente a ISSUE-01 do SafeZone Studies seguindo estritamente o AGENTS.md e o Design Doc em `00-anything/05 - separacao certificacoes e modo italiano 2026-12-09/00-design-doc-e-estrategia-pedagogica.md`.

Contexto:
- Projeto React 19 + TypeScript + Vite 8 + Supabase (PostgreSQL com RLS).
- Precisamos isolar 3 trilhas de estudo: `'AI-200' | 'AI-103' | 'ITALIANO'`.

Tarefas exatas:
1. Crie `supabase/migrations/20261209_study_tracks_and_italian.sql` adicionando `study_track` (default `'AI-200'`, check `('AI-200', 'AI-103', 'ITALIANO')`) em `contents`, `flashcards` e `study_sessions`; `cefr_level` em `contents`; suporte ao formato `'cloze'` e coluna `language_meta jsonb` em `flashcards`; índices compostos por `(user_id, study_track, ...)` e backfill idempotente para `AI-103` e `ITALIANO`.
2. Atualize `src/types/index.ts` com `StudyTrackId`, `CefrLevel`, `ItalianParagraph`, `VocabularyItem`, `FlashcardLanguageMeta`, estendendo `StudyGuideSection`, `Content`, `Flashcard`, `StudySession`, `UserSettings` e `AIPromptContext`.
3. Atualize `src/storage/index.ts` mapeando as novas colunas e adicionando filtro opcional `studyTrack?: StudyTrackId` em `contentService`, `flashcardService` (`getAll`, `getDue`, `getNewCards`, `getUpcoming`, `getStats`) e `sessionService` (`getRecent`, `getStreak`, `getTotalStats`), além de `contentService.moveTrack(contentId, targetTrack)`.

Validação obrigatória ao final:
- Execute `npm run lint`, `npm run build` e `npm run test:unit`.
- Faça commit semântico: `feat(db): isolar trilhas de estudo no Supabase, storage e tipos`.
```
