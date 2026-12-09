# ISSUE-02 — Contexto Global de Trilha & Seletor `TrackSwitcherStl` no Header e Sidebar

* **Título Semântico:** `feat(trilhas): criar StudyTrackContext e seletor global TrackSwitcherStl no Header e Sidebar`
* **Fase:** 2 de 7
* **Dependências:** `ISSUE-01`

---

## 🎯 Objetivo Funcional
Tornar explícito e inconfundível **qual campo de estudo está ativo a qualquer momento** (`AI-200`, `AI-103` ou `ITALIANO`), com um seletor global sempre acessível no `Header` (`TrackSwitcherStl`), barra cromática de identidade no topo, indicador na `Sidebar` e rodapé dinâmico no `MainLayout`.

---

## 🛠️ Passo a Passo Técnico

1. **Criar `src/context/StudyTrackContext.tsx`**:
   - Definir metadados ricos por trilha (`STUDY_TRACKS`):
     - `AI-200`: ícone `☁️`, label `Azure AI-200`, shortLabel `AI-200`, subtitle `App & Agent Developer`, accent `#2563eb`, methodLabel `30% Apostila · 70% Questões`.
     - `AI-103`: ícone `🧠`, label `Azure AI-103`, shortLabel `AI-103`, subtitle `Designing AI Solutions`, accent `#7c3aed`, methodLabel `30% Apostila · 70% Questões`.
     - `ITALIANO`: ícone `🇮🇹`, label `Italiano`, shortLabel `Italiano`, subtitle `Do Zero (A0 → A2)`, accent `#059669`, methodLabel `40% Leitura i+1 · 60% Contexto`.
   - Estado `activeTrack: StudyTrackId` inicializado de:
     1) query param `?track=` ou `?exam=` (se válido);
     2) `localStorage.getItem('safezone-active-track')`;
     3) `settingsService.get()` (`targetExam`);
     4) fallback `'AI-200'`.
   - Função `setActiveTrack(track: StudyTrackId)` que atualiza o estado, persiste em `localStorage` e sincroniza com `settingsService.update({ targetExam: track })` quando autenticado.
   - Exportar `StudyTrackProvider` e hook `useStudyTrack()`.

2. **Integrar `StudyTrackProvider` em `src/App.tsx`**:
   - Envolver `<BrowserRouter>` com `<StudyTrackProvider>` (dentro de `<AuthProvider>` para poder sincronizar com o usuário logado).

3. **Atualizar `src/components/layout/Header.tsx`**:
   - Adicionar barra superior de `3px` (`TrackAccentBarStl`) na cor semântica da trilha ativa.
   - Inserir `TrackSwitcherStl` (botões em pílula `role="tablist"` ou grupo de botões acessíveis com `aria-pressed`) permitindo alternar entre `☁️ AI-200`, `🧠 AI-103` e `🇮🇹 Italiano` com 1 clique de qualquer tela.

4. **Atualizar `src/components/layout/Sidebar.tsx` e `src/components/layout/MainLayout.tsx`**:
   - Na `Sidebar.tsx`, exibir a trilha ativa no bloco do usuário/rodapé (`UserRole` dinâmico com ícone + nome da trilha ativa em vez de texto fixo `"AI-200 / AI-103"`).
   - No `MainLayout.tsx`, atualizar o texto do `FooterInnerStl` dinamicamente conforme a trilha ativa (ex: `"SafeZone Studies — Azure AI-200"` vs `"SafeZone Studies — Italiano do Zero"`).

---

## ✅ Critérios de Aceitação (DoD)
- [ ] Trocar a trilha no `Header` atualiza imediatamente `Sidebar`, `MainLayout` e persiste após `F5`.
- [ ] Todos os novos componentes estilizados usam o sufixo `Stl` e zero `.css` em `src/`.
- [ ] `npm run lint`, `npm run build` e `npm run graph:circular` passam sem erros.

---

## 📋 Prompt Copiável para Execução Autônoma (Sem Linear MCP)

```markdown
Implemente a ISSUE-02 do SafeZone Studies seguindo o AGENTS.md (zero CSS cru em src/, sufixo Stl em novos styled-components) e o Design Doc em `00-anything/05 - separacao certificacoes e modo italiano 2026-12-09/00-design-doc-e-estrategia-pedagogica.md`.

Pré-requisito: ISSUE-01 concluída (`StudyTrackId` em `src/types/index.ts`).

Tarefas exatas:
1. Crie `src/context/StudyTrackContext.tsx` com `STUDY_TRACKS` (`AI-200`, `AI-103`, `ITALIANO`), `StudyTrackProvider` e `useStudyTrack()`. Sincronize com `localStorage` (`safezone-active-track`), query params `?track=`/`?exam=` e `settingsService`.
2. Envolva `<BrowserRouter>` em `src/App.tsx` com `<StudyTrackProvider>`.
3. Em `src/components/layout/Header.tsx`, adicione a faixa cromática superior `TrackAccentBarStl` e o seletor `TrackSwitcherStl` (`AI-200 | AI-103 | Italiano`).
4. Em `src/components/layout/Sidebar.tsx` e `src/components/layout/MainLayout.tsx`, substitua rótulos fixos `"AI-200 / AI-103"` pelo estado dinâmico de `useStudyTrack()`.

Validação: `npm run lint`, `npm run build`, `npm run graph:circular`.
Commit: `feat(trilhas): criar StudyTrackContext e seletor global no Header e Sidebar`.
```
