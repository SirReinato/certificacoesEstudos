# ISSUE-07 — Testes Unitários, E2E Playwright & Governança (`AGENTS.md` / `README.md`)

* **Título Semântico:** `test(trilhas-italiano): validar isolamento de trilhas e modo Italiano com testes unitários/E2E e atualizar AGENTS.md`
* **Fase:** 7 de 7
* **Dependências:** `ISSUE-01` a `ISSUE-06`

---

## 🎯 Objetivo Funcional
Validar de ponta a ponta que:
1. O isolamento entre `AI-200`, `AI-103` e `ITALIANO` não vaza cartões nem contadores entre filas;
2. O modo Italiano (leitura bilingue com revelação de tradução + `ClozeCardStl` no SM-2 + gerador de texto diário) funciona sem regressões;
3. Toda a governança do projeto (`AGENTS.md`, `README.md`, `oxlint`, `madge`, `tsc`, `playwright`) está 100% em conformidade antes do merge.

---

## 🛠️ Passo a Passo Técnico

1. **Testes Unitários (`tests/unit/`)**:
   - Criar `tests/unit/italianTrack.test.ts` testando:
     - Mapeamento dos 18 módulos `A0`, `A1`, `A2`;
     - Cálculo de módulos dominados (`>= 5` cartões em `review` com `repetitions >= 2`) e detecção de módulo com dificuldade (`lapses > 0`).
   - Criar/estender teste unitário para parsing seguro de respostas de IA com `italianParagraphs`, `vocabulary`, `cloze` e `languageMeta`, garantindo retrocompatibilidade com apostilas Azure.

2. **Testes E2E Playwright (`tests/e2e/`)**:
   - Criar `tests/e2e/study-tracks-and-italian.spec.ts` cobrindo:
     - Alternância no `TrackSwitcherStl` (`AI-200` ↔ `AI-103` ↔ `ITALIANO`) mantendo isolamento estrito das filas no `Dashboard`, `Biblioteca` e `EstudoDiario`.
     - Abertura de material `ITALIANO` em `/estudo?content=...`: verificação de que a tradução inicia oculta, revela ao clicar, e transição para Etapa 2 exibindo `ClozeCardStl` e avaliando com notas SM-2 (`1..4`).
     - Geração simulada (mock de rota/Supabase) de Texto Diário em Italiano na Home.
   - Reexecutar suítes E2E existentes (`tests/e2e/study-session.spec.ts`, `tests/e2e/official-study.spec.ts`, etc.) para garantir zero regressões.

3. **Atualização Obrigatória de Governança (`AGENTS.md` e `README.md`)**:
   - Atualizar `AGENTS.md`:
     - Seção 1 (Visão geral) e Regra 5 (Fidelidade ao domínio: agora cobre certificações Microsoft Azure `AI-200`, `AI-103` **e** o módulo de idiomas `ITALIANO` do zero `A0 → A2`).
     - Seção 5 (Estrutura de pastas e arquivos adicionados: `StudyTrackContext.tsx`, `ttsService.ts`, `italianTrack.ts`, `italianStudyService.ts`, `ItalianReadingPanel.tsx`, `ClozeCard.tsx`, `ItalianDashboardPanel.tsx`, migration `20261209_study_tracks_and_italian.sql`).
     - Seção 7 (Modelo de dados: `study_track`, `cefr_level`, `language_meta`, formato `cloze`).
     - Seção 8 (Regras de negócio: separação estrita por `study_track` e metodologia 40/60 de Italiano).
     - Tabela de **Histórico de alterações deste arquivo** com entrada datada e resumo objetivo.
   - Atualizar `README.md` documentando os 3 campos de estudo e o modo Italiano.

4. **Bateria Final de Verificação**:
   - `npm run lint`
   - `npm run build`
   - `npm run graph:circular`
   - `npm run test:unit`
   - `npm run test:e2e`

---

## ✅ Critérios de Aceitação (DoD)
- [ ] Todos os testes unitários (`npm run test:unit`) e E2E (`npm run test:e2e`) passam sem skips ou falhas.
- [ ] `npm run lint`, `npm run build` e `npm run graph:circular` limpos.
- [ ] `AGENTS.md` e `README.md` atualizados e histórico registrado.
- [ ] Branch `feature/trilhas-estudo-e-modo-italiano` com commits semânticos e push atualizado no remoto.

---

## 📋 Prompt Copiável para Execução Autônoma (Sem Linear MCP)

```markdown
Implemente a ISSUE-07 do SafeZone Studies seguindo o AGENTS.md e o Design Doc em `00-anything/05 - separacao certificacoes e modo italiano 2026-12-09/00-design-doc-e-estrategia-pedagogica.md`.

Pré-requisitos: ISSUE-01 a ISSUE-06 concluídas.

Tarefas exatas:
1. Crie testes unitários em `tests/unit/italianTrack.test.ts` cobrindo `getItalianTrail` e compatibilidade de parsing.
2. Crie testes E2E em `tests/e2e/study-tracks-and-italian.spec.ts` cobrindo troca de trilha sem vazamento entre filas, leitura bilingue com tradução sob demanda e avaliação SM-2 em `ClozeCardStl`.
3. Execute `npm run lint`, `npm run build`, `npm run graph:circular`, `npm run test:unit` e `npm run test:e2e` corrigindo qualquer falha.
4. Atualize `AGENTS.md` (seções de visão geral, arquitetura, estrutura de arquivos, schema, regras de negócio e tabela de histórico) e `README.md`.

Commit: `test(trilhas-italiano): validar isolamento de trilhas, modo italiano e atualizar AGENTS.md`.
```
