# ISSUE-04 — Motor de IA para Italiano (CEFR A0–B1), Currículo de 18 Módulos & Texto Diário

* **Título Semântico:** `feat(italiano-ia): implementar prompts CEFR A0-B1, currículo de 18 módulos e gerador de texto diário com reciclagem de erros`
* **Fase:** 4 de 7
* **Dependências:** `ISSUE-01`

---

## 🎯 Objetivo Funcional
Implementar toda a inteligência pedagógica do modo Italiano:
1. Prompts especializados em `src/services/aiService.ts` para falantes de Português Brasileiro aprendendo Italiano do zero (leitura graduada $i+1$, falsos cognatos, guia fonético e mix de cartões `cloze`, `multiple-choice` e `flip`);
2. Currículo estruturado de **18 módulos progressivos (`A0 → A1 → A2`)** em `src/services/italianTrack.ts`;
3. Serviço `src/services/italianStudyService.ts` para gerar sob demanda aulas da trilha e **Textos/Diálogos Diários com IA** que reciclam automaticamente palavras com `lapses > 0` no SM-2.

---

## 🛠️ Passo a Passo Técnico

1. **Estender `src/services/aiService.ts`**:
   - Manter `SYSTEM_PROMPT` e `buildExamContextPrompt` intactos para `AI-200` e `AI-103`.
   - Criar `ITALIAN_SYSTEM_PROMPT` e `buildItalianContextPrompt(cefrLevel, skills, recycledTerms)`:
     - Instruir a IA a gerar para cada seção de `studyGuide`:
       - `title`, `content` (explicação curta em PT-BR), `executiveSummary`;
       - `italianParagraphs`: array de `{ italian, portuguese, phoneticHint? }` (frases curtas graduadas no nível CEFR alvo);
       - `vocabulary`: array de `{ italian, portuguese, phonetic?, example? }` (focando *chunks* úteis em contexto);
       - `grammarNotes`: regras práticas e diretas em PT-BR;
       - `cognateTraps`: falsos cognatos e pegadinhas PT-BR ↔ IT relevantes ao trecho.
     - Instruir a IA a gerar em `flashcards` **somente cartões contextuais em frases reais** (nunca palavras soltas):
       - ~40% `format: 'cloze'` com `languageMeta: { audioText, clozeAnswer, phoneticHint, grammarNote, cefrLevel }`;
       - ~35% `format: 'multiple-choice'` (artigos, preposições, *essere/avere*, falsos cognatos);
       - ~25% `format: 'flip'` com `languageMeta: { audioText, phoneticHint, cefrLevel }`.
   - Atualizar `generateFlashcardsFromContent(...)` para aceitar `track: StudyTrackId` (retrocompatível) e `cefrLevel?: CefrLevel`.
   - Atualizar `parseAIResponse(...)` para parsear com segurança `italianParagraphs`, `vocabulary`, `grammarNotes`, `cognateTraps`, `format === 'cloze'` e `languageMeta`, sem quebrar respostas antigas de Azure.
   - Exportar função auxiliar `generateDailyItalianMaterial(options, config)` que gera um texto/diálogo diário inédito a partir de um tema/formato e lista de termos para reciclar.

2. **Criar `src/services/italianTrack.ts`**:
   - Definir `ITALIAN_MODULES` com os **18 módulos** (`A0`: 1–5, `A1`: 6–12, `A2`: 13–18), cada um com `{ id, order, level, title, objective, grammarFocus, promptHint, aliases }`.
   - Implementar `getItalianTrail(contents: Content[], cards: Flashcard[])`:
     - Mapeia materiais (`italiano-mod-<id>`) e cartões associados;
     - Calcula `weak` (`lapses > 0 && repetitions < 2`) e `confirmed` (`lastReviewed && repetitions >= 2 && state === 'review'`);
     - Considera módulo concluído quando `confirmed.length >= 5`;
     - Retorna `{ modules, completed, total: 18, currentLevel, difficulty, next, byLevel: { A0, A1, A2 } }`.

3. **Criar `src/services/italianStudyService.ts`**:
   - `getWeakItalianTerms(limit = 5)`: busca cartões com `studyTrack = 'ITALIANO'` e `lapses > 0` (ou `state === 'relearning'`), extraindo até 5 palavras/expressões prioritárias para reciclagem.
   - `generateItalianModuleLesson(module, config)`: gera e salva no Supabase (`studyTrack: 'ITALIANO'`, `cefrLevel: module.level`, tag `'italiano-mod-' + module.id`) a leitura graduada + cartões SM-2 do módulo.
   - `generateDailyItalianStory({ level, format, customTopic }, config)`: coleta `getWeakItalianTerms(5)`, gera o texto diário via `aiService`, e salva como `Content` (`studyTrack: 'ITALIANO'`, `cefrLevel: level`, tags `['ITALIANO', 'leitura-diaria', level]`) + cartões SM-2.

---

## ✅ Critérios de Aceitação (DoD)
- [ ] `aiService.ts` continua 100% compatível com `AI-200` e `AI-103` e gera JSON válido para `ITALIANO` com `italianParagraphs`, `vocabulary`, `cloze` e `languageMeta`.
- [ ] `italianTrack.ts` calcula corretamente o progresso dos 18 módulos por nível (`A0`, `A1`, `A2`).
- [ ] `italianStudyService.ts` recicla termos com `lapses > 0` ao gerar o texto diário e persiste `Content` + `Flashcard[]` com `studyTrack: 'ITALIANO'`.
- [ ] `npm run lint`, `npm run build` e `npm run graph:circular` passam sem erros.

---

## 📋 Prompt Copiável para Execução Autônoma (Sem Linear MCP)

```markdown
Implemente a ISSUE-04 do SafeZone Studies seguindo o AGENTS.md e o Design Doc em `00-anything/05 - separacao certificacoes e modo italiano 2026-12-09/00-design-doc-e-estrategia-pedagogica.md`.

Pré-requisito: ISSUE-01 concluída.

Tarefas exatas:
1. Em `src/services/aiService.ts`, adicione `ITALIAN_SYSTEM_PROMPT`, `buildItalianContextPrompt`, suporte a `track: StudyTrackId` e `cefrLevel?: CefrLevel` em `generateFlashcardsFromContent`, parsing seguro em `parseAIResponse` para `italianParagraphs`, `vocabulary`, `grammarNotes`, `cognateTraps`, `format: 'cloze'` e `languageMeta`, além de `generateDailyItalianMaterial`.
2. Crie `src/services/italianTrack.ts` com os 18 módulos (`A0`, `A1`, `A2`) e `getItalianTrail(contents, cards)`.
3. Crie `src/services/italianStudyService.ts` com `getWeakItalianTerms`, `generateItalianModuleLesson` e `generateDailyItalianStory` (com reciclagem automática de cartões com `lapses > 0`).

Validação: `npm run lint`, `npm run build`, `npm run graph:circular`.
Commit: `feat(italiano-ia): implementar prompts CEFR A0-B1, trilha de 18 módulos e texto diário`.
```
