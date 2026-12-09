# ISSUE-05 — Serviço Web Speech TTS (`it-IT`), Leitura Bilingue e `ClozeCardStl` no `EstudoDiario`

* **Título Semântico:** `feat(italiano-ui): criar serviço Web Speech TTS (it-IT), painel de leitura bilingue e ClozeCardStl no EstudoDiario`
* **Fase:** 5 de 7
* **Dependências:** `ISSUE-03`, `ISSUE-04`

---

## 🎯 Objetivo Funcional
Construir a experiência de estudo 40/60 para Italiano dentro de `EstudoDiario.tsx`:
1. Áudio gratuito de pronúncia `it-IT` (`1.0x` normal e `0.75x` lento) via Web Speech API;
2. Painel de Leitura Graduada Bilingue (`ItalianReadingPanelStl`) com revelação de tradução sob demanda, *chunks* de vocabulário, guia fonético e falsos cognatos;
3. Componente `ClozeCardStl` integrado ao motor Anki SM-2 (`previewReview` e atalhos `Espaço` / `1..4`) + suporte de áudio `it-IT` nos cards `flip` e `cloze`.

---

## 🛠️ Passo a Passo Técnico

1. **Criar `src/services/ttsService.ts`**:
   - Wrapper seguro sobre `window.speechSynthesis` (`isSpeechSupported()`, `stopSpeech()`, `speakItalian(text: string, rate: 1.0 | 0.75 = 1.0)`).
   - Seleção prioritária de voz `it-IT` (ou `it`) disponível no navegador, com fallback limpo sem lançar exceções caso o navegador ou ambiente headless não suporte `speechSynthesis`.

2. **Criar `src/components/study/ItalianReadingPanel.tsx`**:
   - Renderiza seções de `studyGuide` quando há `italianParagraphs`, `vocabulary`, `grammarNotes` ou `cognateTraps` (com fallback limpo para seções de texto simples).
   - Cada parágrafo/sentença em `italianParagraphs` exibe:
     - Texto em italiano legível e destacado;
     - Botões `🔊 1x` e `🐢 0.75x` para ouvir a pronúncia daquela frase (usando `ttsService`);
     - Botão `"👁️ Ver tradução"` (oculta por padrão para estimular decodificação ativa) + toggle global `"Mostrar/Ocultar todas as traduções"`;
     - `phoneticHint` discreta quando presente.
   - Tabela de *Chunks & Vocabulário-Chave* (`VocabTableStl`) com botão `🔊` por item.
   - Callouts específicos: `"⚠️ Falsos Amigos & Pontes PT-BR ↔ IT"` (`CognateTrapStl`) e `"📝 Notas Gramaticais"` (`GrammarNoteStl`).
   - **Regra estrita**: Todos os styled-components com sufixo `Stl` e zero CSS cru.

3. **Criar `src/components/study/ClozeCard.tsx`**:
   - Componente `ClozeCard` (`ClozeCardStl`, `ClozeBlankStl`, `ClozeHintStl`, `ClozeInputStl`, `AudioButtonStl`).
   - Frente: frase com lacuna (`___`), dica semântica/gramatical em PT-BR e campo opcional de digitação rápida (para quem quiser treinar ortografia antes de revelar).
   - Ao clicar em `"Mostrar resposta"` ou pressionar `Espaço`: revela a frase completa com a palavra-alvo destacada, exibe a tradução/explicação (`back`, `literalTranslation`, `grammarNote`), oferece botão `🔊 Ouvir frase (1x / 0.75x)` e exibe os 4 botões SM-2 (`1 Novamente`, `2 Difícil`, `3 Bom`, `4 Fácil`) com intervalos de `previewReview`.
   - Suporte completo aos atalhos `Espaço` (revelar) e `1..4` (avaliar após revelar).

4. **Integrar em `src/pages/EstudoDiario.tsx`**:
   - Quando o conteúdo ou a trilha ativa for `ITALIANO`:
     - Na Etapa 1 (Leitura), renderizar `ItalianReadingPanel` e exibir o texto orientador da metodologia **40% Leitura Compreensível / 60% Prática Contextual**.
     - Na Etapa 2 (Cartões), renderizar `ClozeCard` quando `currentCard.format === 'cloze' && currentCard.languageMeta?.clozeAnswer`, `MultipleChoiceCard` quando `multiple-choice`, e adicionar botão `🔊 Ouvir` + `phoneticHint` no card `flip` quando `currentCard.languageMeta?.audioText` existir.
     - Garantir `stopSpeech()` no unmount e na troca de cartão.

---

## ✅ Critérios de Aceitação (DoD)
- [ ] Painel de leitura bilingue oculta traduções por padrão e revela por frase ou em lote; botões `1.0x` e `0.75x` acionam `ttsService` sem erros em navegadores sem voz.
- [ ] `ClozeCardStl` funciona com clique e teclado (`Espaço` revela, `1..4` avalia) e grava corretamente no SM-2.
- [ ] Todos os novos componentes usam sufixo `Stl` e zero `.css`.
- [ ] `npm run lint`, `npm run build` e `npm run graph:circular` passam sem erros.

---

## 📋 Prompt Copiável para Execução Autônoma (Sem Linear MCP)

```markdown
Implemente a ISSUE-05 do SafeZone Studies seguindo o AGENTS.md (zero CSS cru em src/, sufixo Stl em novos styled-components) e o Design Doc em `00-anything/05 - separacao certificacoes e modo italiano 2026-12-09/00-design-doc-e-estrategia-pedagogica.md`.

Pré-requisitos: ISSUE-03 e ISSUE-04 concluídas.

Tarefas exatas:
1. Crie `src/services/ttsService.ts` com `isSpeechSupported`, `stopSpeech` e `speakItalian(text, rate: 1.0 | 0.75)` usando Web Speech API (`it-IT`) com fallback gracioso.
2. Crie `src/components/study/ItalianReadingPanel.tsx` com sentenças clicáveis, toggle de tradução oculta por padrão, botões `1.0x`/`0.75x`, tabela de vocabulário, notas gramaticais e falsos cognatos.
3. Crie `src/components/study/ClozeCard.tsx` (`ClozeCardStl`) integrado ao SM-2 (`previewReview` + atalhos `Espaço` e `1..4`) e áudio `it-IT`.
4. Atualize `src/pages/EstudoDiario.tsx` para usar `ItalianReadingPanel` e `ClozeCard` no modo `ITALIANO` (metodologia 40/60) e áudio em cartões `flip` com `languageMeta.audioText`.

Validação: `npm run lint`, `npm run build`, `npm run graph:circular`.
Commit: `feat(italiano-ui): criar TTS it-IT, leitura bilingue e ClozeCardStl no EstudoDiario`.
```
