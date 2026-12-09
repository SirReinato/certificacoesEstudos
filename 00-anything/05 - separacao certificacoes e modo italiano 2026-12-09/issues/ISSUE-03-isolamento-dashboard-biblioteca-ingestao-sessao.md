# ISSUE-03 — Isolamento Completo de Dashboard, Biblioteca, Ingestão, Sessão SM-2 e Atividade

* **Título Semântico:** `feat(estudo): isolar filas SM-2, Dashboard, Biblioteca, NovoConteudo e Atividade pela trilha ativa`
* **Fase:** 3 de 7
* **Dependências:** `ISSUE-01`, `ISSUE-02`

---

## 🎯 Objetivo Funcional
Garantir isolamento total de dados e UX entre `AI-200`, `AI-103` e `ITALIANO` em todas as páginas da aplicação: ao selecionar `AI-103`, o usuário vê apenas fila, KPIs, biblioteca e histórico da `AI-103`; ao selecionar `AI-200`, apenas `AI-200`; ao selecionar `ITALIANO`, apenas `ITALIANO`.

---

## 🛠️ Passo a Passo Técnico

1. **Isolar `src/hooks/useStudySession.ts` e `src/hooks/index.ts`**:
   - Em `useStudySession.ts`: `startSession(limit, contentId, practice, newCardsLimit, studyTrack)` deve passar `studyTrack` para `flashcardService.getDue`, `getNewCards` e `getUpcoming`, e gravar `studyTrack` em `sessionService.create(...)`.
   - Em `src/hooks/index.ts`:
     - `useLibrary(studyTrack?: StudyTrackId)` filtra `contents` e `stats` pela trilha quando informada.
     - `useContentProcessor` recebe `studyTrack: StudyTrackId` e `cefrLevel?: CefrLevel` explicitamente do formulário (substituindo a adivinhação cega de `detectExamCode()` como padrão; mantendo fallback apenas se não informado).

2. **Atualizar `src/pages/EstudoDiario.tsx`**:
   - Ler `activeTrack` de `useStudyTrack()` (respeitando `?track=` ou `?exam=` se vier na URL).
   - Passar `activeTrack` para `startSession(...)` quando não houver `contentId` específico (e se houver `contentId`, usar o `content.studyTrack` carregado).
   - Exibir um badge/banner discreto no `PageHeader` identificando exatamente a trilha da sessão atual (ex.: `☁️ Azure AI-200` vs `🧠 Azure AI-103` vs `🇮🇹 Italiano`).

3. **Atualizar `src/pages/Dashboard.tsx`**:
   - Remover o estado local isolado de `exam` e consumir `activeTrack` de `useStudyTrack()`.
   - Filtrar `queue` (`getDue`, `getNewCards`, `getUpcoming`), `trailCards`, `contents` e `recentActivity` pela `activeTrack`.
   - Quando `activeTrack === 'AI-200'` ou `'AI-103'`, manter a seção "Trilha oficial" sincronizada com `activeTrack` (sem precisar de um segundo seletor desconectado no rodapé, ou mantendo sincronizado bidirecionalmente com `setActiveTrack`).

4. **Atualizar `src/pages/Biblioteca.tsx`**:
   - Adicionar filtro de trilha com padrão na `activeTrack` (com opção `"Todas as trilhas"` para visão geral).
   - Exibir o badge colorido da trilha em cada card/linha da biblioteca.
   - Adicionar no menu/modal de edição de cada conteúdo a opção rápida **"Mover para outra trilha"** usando `contentService.moveTrack(id, targetTrack)` (essencial para reclassificar conteúdos antigos pós-backfill).

5. **Atualizar `src/pages/NovoConteudo.tsx`**:
   - Adicionar seletor explícito e obrigatório de **Campo de Estudo** (`☁️ Azure AI-200`, `🧠 Azure AI-103`, `🇮🇹 Italiano`) pré-selecionado com `activeTrack`.
   - Quando `ITALIANO` estiver selecionado, exibir seletor de **Nível CEFR** (`A0 - Iniciante Zero`, `A1 - Básico`, `A2 - Pré-intermediário`, `B1 - Intermediário`) e ajustar placeholders/tags padrão (ex: `italiano, a0` em vez de `notebooklm, azure`).

6. **Atualizar `src/pages/Atividade.tsx`**:
   - Adicionar filtro por trilha (padrão `activeTrack` com opção `"Todas"`) e badge da trilha em cada sessão listada.

---

## ✅ Critérios de Aceitação (DoD)
- [ ] Ao alternar entre `AI-200`, `AI-103` e `ITALIANO` no Header, `Dashboard`, `Biblioteca`, `EstudoDiario` e `Atividade` atualizam suas filas e contadores sem misturar cartões de outra trilha.
- [ ] `NovoConteudo` salva o `study_track` selecionado explicitamente pelo usuário no Supabase.
- [ ] É possível mover um conteúdo existente entre trilhas na `Biblioteca`.
- [ ] `npm run lint` e `npm run build` passam sem erros.

---

## 📋 Prompt Copiável para Execução Autônoma (Sem Linear MCP)

```markdown
Implemente a ISSUE-03 do SafeZone Studies seguindo o AGENTS.md e o Design Doc em `00-anything/05 - separacao certificacoes e modo italiano 2026-12-09/00-design-doc-e-estrategia-pedagogica.md`.

Pré-requisitos: ISSUE-01 e ISSUE-02 concluídas.

Tarefas exatas:
1. Atualize `src/hooks/useStudySession.ts` e `src/hooks/index.ts` (`useLibrary`, `useContentProcessor`) para receber e propagar `studyTrack: StudyTrackId` (e `cefrLevel`) nas consultas SM-2, criação de sessões e ingestão de conteúdos.
2. Atualize `src/pages/Dashboard.tsx` para usar `useStudyTrack()`, filtrando fila "Estudar agora", KPIs e trilha oficial pela trilha ativa.
3. Atualize `src/pages/Biblioteca.tsx` com filtro por trilha (padrão `activeTrack` + opção "Todas"), badge da trilha nos cards e ação para mover conteúdo via `contentService.moveTrack`.
4. Atualize `src/pages/NovoConteudo.tsx` com seletor explícito de Campo de Estudo (`AI-200 | AI-103 | ITALIANO`) e seletor de nível CEFR (`A0–B1`) quando `ITALIANO`.
5. Atualize `src/pages/EstudoDiario.tsx` e `src/pages/Atividade.tsx` para exibir e filtrar pela trilha ativa.

Validação: `npm run lint`, `npm run build`.
Commit: `feat(estudo): isolar filas SM-2, Dashboard, Biblioteca, NovoConteudo e Atividade por trilha`.
```
