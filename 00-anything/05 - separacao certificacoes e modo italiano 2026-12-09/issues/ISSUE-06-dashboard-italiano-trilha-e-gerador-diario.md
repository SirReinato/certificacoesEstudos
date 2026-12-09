# ISSUE-06 — Painel Italiano na Home (`A0–A2`) & Gerador de Texto Diário por IA

* **Título Semântico:** `feat(italiano-home): integrar trilha guiada A0-A2 e gerador de leitura diária no Dashboard e NovoConteudo`
* **Fase:** 6 de 7
* **Dependências:** `ISSUE-04`, `ISSUE-05`

---

## 🎯 Objetivo Funcional
Dar ao usuário, quando a trilha ativa for `ITALIANO`, uma Home dedicada com:
1. Progresso visual na trilha guiada **Italiano do Zero (`A0 → A1 → A2`, 18 módulos)** com botão de 1 clique para gerar a aula do próximo módulo (ou reforçar um módulo com lapsos);
2. Gerador de **"✨ Texto Diário em Italiano com IA"** (escolha de nível CEFR, formato e tema, com exibição das palavras difíceis que serão recicladas automaticamente do histórico de erros do SM-2).

---

## 🛠️ Passo a Passo Técnico

1. **Criar `src/components/dashboard/ItalianDashboardPanel.tsx`**:
   - Recebe `contents`, `cards` (já filtrados para `ITALIANO`) e callback `onGenerated(contentId: string)`.
   - Calcula progresso via `getItalianTrail(contents, cards)` (`src/services/italianTrack.ts`).
   - **Bloco A — Trilha Guiada (`A0 → A1 → A2`)**:
     - Exibe nível atual (`A0`, `A1`, `A2`), barra de progresso geral (`X de 18 módulos dominados`) e chips de progresso por nível.
     - Destaca o módulo recomendado (`trail.difficulty ?? trail.next`) com objetivo comunicativo e foco gramatical.
     - Botão **"Gerar Aula do Módulo com IA"** (ou **"Abrir Aula do Módulo"** se já existir material gerado), chamando `generateItalianModuleLesson(...)` e redirecionando para `/estudo?content=<id>` (Etapa 1: Leitura 40%).
   - **Bloco B — Gerador de Texto Diário com IA (*Daily Italian Story*)**:
     - Seletor de nível CEFR (`A0`, `A1`, `A2`, `B1`).
     - Seletor de formato (`Diálogo Cotidiano`, `Micro-história`, `Cultura Italiana`, `Viagem & Gastronomia`, `Tema Livre`).
     - Campo opcional de tema livre (ex: `"Pedindo gelato em Roma"`).
     - Preview automático de até 5 termos com `lapses > 0` obtidos via `getWeakItalianTerms(5)` com badge `"♻️ Reciclando seus erros recentes"`.
     - Botão **"✨ Gerar Leitura & Cards de Hoje"** que chama `generateDailyItalianStory(...)` e abre a leitura em `/estudo?content=<id>`.
   - Todos os styled-components com sufixo `Stl` e zero CSS cru.

2. **Integrar em `src/pages/Dashboard.tsx`**:
   - Quando `activeTrack === 'ITALIANO'`:
     - Ocultar o bloco `"Trilha oficial"` do Microsoft Learn (`AI-200 / AI-103`) e o `OfficialStudy`.
     - Renderizar `<ItalianDashboardPanel ... />`.
     - Ajustar subtítulo do `Dashboard` para `"Acompanhe sua evolução no Italiano do Zero (A0 → A2)"`.
   - Quando `activeTrack === 'AI-200'` ou `'AI-103'`:
     - Manter o fluxo oficial Microsoft Learn intacto, sincronizado com `activeTrack`.

3. **Adicionar Atalho em `src/pages/NovoConteudo.tsx`**:
   - Quando o campo selecionado em `NovoConteudo` for `ITALIANO`, oferecer uma 5ª aba ou card de destaque **"✨ Gerar Texto Diário com IA"** reutilizando `generateDailyItalianStory(...)`, além das abas normais (`Markdown`, `PDF`, `Link`, `Texto`).

---

## ✅ Critérios de Aceitação (DoD)
- [ ] Ao selecionar `🇮🇹 Italiano` no Header, o `Dashboard` exibe a trilha `A0–A2` (18 módulos) e o gerador de Texto Diário com reciclagem de erros.
- [ ] Ao selecionar `AI-200` ou `AI-103`, o `Dashboard` exibe exclusivamente a trilha Microsoft Learn correspondente.
- [ ] Gerar uma aula de módulo ou um texto diário cria o `Content` + `Flashcard[]` com `studyTrack: 'ITALIANO'` e abre diretamente na Etapa 1 de Leitura.
- [ ] `npm run lint`, `npm run build` e `npm run graph:circular` passam sem erros.

---

## 📋 Prompt Copiável para Execução Autônoma (Sem Linear MCP)

```markdown
Implemente a ISSUE-06 do SafeZone Studies seguindo o AGENTS.md (zero CSS cru em src/, sufixo Stl em novos styled-components) e o Design Doc em `00-anything/05 - separacao certificacoes e modo italiano 2026-12-09/00-design-doc-e-estrategia-pedagogica.md`.

Pré-requisitos: ISSUE-04 e ISSUE-05 concluídas.

Tarefas exatas:
1. Crie `src/components/dashboard/ItalianDashboardPanel.tsx` exibindo:
   - Progresso da trilha de 18 módulos (`A0`, `A1`, `A2`) via `getItalianTrail`;
   - Botão para gerar/abrir a aula do módulo recomendado via `generateItalianModuleLesson`;
   - Gerador de "Texto Diário em Italiano com IA" (`generateDailyItalianStory`) com nível CEFR, formato, tema livre e lista de termos reciclados via `getWeakItalianTerms`.
2. Atualize `src/pages/Dashboard.tsx` para renderizar `ItalianDashboardPanel` quando `activeTrack === 'ITALIANO'` e manter `OfficialStudy` apenas para `AI-200`/`AI-103`.
3. Atualize `src/pages/NovoConteudo.tsx` com atalho para geração de Texto Diário quando `ITALIANO` estiver selecionado.

Validação: `npm run lint`, `npm run build`, `npm run graph:circular`.
Commit: `feat(italiano-home): integrar trilha A0-A2 e gerador de texto diário no Dashboard`.
```
