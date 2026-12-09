# Design Doc & Estratégia Pedagógica: Separação Exata por Campo de Estudo + Modo Italiano do Zero

* **Autor:** Renato Lima / SafeZone Studies
* **Status:** Planejamento Completo (Aguardando Aprovação para Execução)
* **Data:** 2026-12-09
* **Diretório:** `00-anything/05 - separacao certificacoes e modo italiano 2026-12-09/`
* **Branch:** `feature/trilhas-estudo-e-modo-italiano`

---

## 1. Visão Geral & Diagnóstico do Problema Atual

O **SafeZone Studies** nasceu focado na preparação para certificações Microsoft Azure (**AI-200** e **AI-103**), mas atualmente sofre de duas limitações estruturais que impedem uma experiência precisa e multi-domínio:

1. **Mistura de Certificações nas Filas, Contadores e Navegação**:
   - As tabelas `contents`, `flashcards` e `study_sessions` no Supabase **não possuem** uma coluna discriminadora de campo/trilha (`study_track`).
   - O `useContentProcessor` em `src/hooks/index.ts` depende de uma heurística por regex (`detectExamCode()`) sobre título/tags/primeiros 3.000 caracteres, o que pode classificar incorretamente materiais genéricos de IA como `AI-200` ou `AI-103`.
   - `flashcardService.getDue()`, `getNewCards()`, `getUpcoming()` e `getStats()` em `src/storage/index.ts` retornam cartões de **todas** as certificações misturados na mesma fila diária.
   - O seletor de exame (`AI-200` / `AI-103`) existe apenas em um `<select>` discreto na seção `"Trilha oficial"` no rodapé de `src/pages/Dashboard.tsx`; ao navegar para `Biblioteca`, `NovoConteudo`, `EstudoDiario` ou `Atividade`, o usuário perde a visibilidade exata de qual certificação está estudando.

2. **Necessidade de um Novo Campo de Estudo: Italiano do Absoluto Zero (`A0 → A1 → A2 → B1`)**:
   - Aprender um idioma do zero exige uma metodologia distinta da preparação para provas técnicas da Microsoft: não basta gerar questões de arquitetura Azure; é preciso combinar **Leitura Graduada Compreensível ($i+1$)**, **áudio nativo de pronúncia**, **decodificação ativa** e **prática contextual em frases (Cloze, Múltipla Escolha e Flip Contextual)** integradas ao motor **Anki SM-2** já existente.
   - Além disso, o usuário deseja três formas complementares de alimentar o estudo de italiano:
     1. **Trilha Guiada do Zero (`A0 → A1 → A2`)** integrada na Home;
     2. **Gerador de Textos/Diálogos Diários por IA** adaptado ao nível e que recicla palavras erradas;
     3. **Importação livre** (`.md` do NotebookLM, PDF, Link ou Texto/música).

---

## 2. Pilar 1 — Arquitetura de Separação Exata por Campo de Estudo

### 2.1 Conceito: Trilha Ativa Global (`StudyTrackId`)

Introduzimos o conceito de **Campo/Trilha de Estudo (`StudyTrackId`)** como cidadão de primeira classe em toda a aplicação:

```typescript
export type StudyTrackId = 'AI-200' | 'AI-103' | 'ITALIANO';
```

### 2.2 Diagrama de Arquitetura e Fluxo de Isolamento

```mermaid
flowchart TD
    Switcher["Header: TrackSwitcherStl (AI-200 | AI-103 | ITALIANO)"] --> Context["StudyTrackContext (Estado Global + URL/localStorage/settings)"]
    Context --> Sidebar["Sidebar (Badge + Subtítulo da Trilha Ativa)"]
    Context --> MainLayout["MainLayout (Barra Cromática + Rodapé Dinâmico)"]
    Context --> Dashboard["Dashboard (Fila, KPIs, Trilha Oficial ou Painel Italiano)"]
    Context --> Biblioteca["Biblioteca (Filtro padrão na Trilha Ativa + Badge + Mover Trilha)"]
    Context --> NovoConteudo["NovoConteudo (Seletor explícito de Trilha + Nível CEFR)"]
    Context --> EstudoDiario["EstudoDiario (Fila SM-2 isolada + Modo 30/70 ou 40/60)"]
    Context --> Atividade["Atividade (Histórico e Métricas por Trilha)"]

    Dashboard --> Storage["src/storage/index.ts (Filtro studyTrack)"]
    Biblioteca --> Storage
    NovoConteudo --> Storage
    EstudoDiario --> Storage
    Atividade --> Storage

    Storage --> Supabase[("Supabase PostgreSQL + RLS (contents, flashcards, study_sessions, settings)")]
```

### 2.3 Identidade Visual das 3 Trilhas

Para que seja **impossível confundir** qual campo está sendo estudado em qualquer tela:

| `StudyTrackId` | Ícone | Rótulo | Subtítulo Curto | Cor Semântica (Token/Accent) | Metodologia |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `AI-200` | `☁️` | **Azure AI-200** | App & Agent Developer | Azul Azure (`#2563eb` / `#3b82f6`) | **30/70** (Apostila + Questões) |
| `AI-103` | `🧠` | **Azure AI-103** | Designing AI Solutions | Roxo/Índigo (`#7c3aed` / `#8b5cf6`) | **30/70** (Apostila + Questões) |
| `ITALIANO` | `🇮🇹` | **Italiano** | Do Zero (A0 → A2) | Verde Esmeralda (`#059669` / `#10b981`) | **40/60** (Leitura $i+1$ + Contexto) |

- **Barra de Identidade no `Header.tsx`**: Uma faixa superior fina (`3px`) na cor da trilha ativa + componente `TrackSwitcherStl` (pílula segmentada sempre visível no `Header` e sincronizada com `Sidebar` e `settings.targetExam` / `activeTrack`).
- **Persistência de Seleção**: Salva em `localStorage` (`safezone-active-track`) para resposta instantânea na abertura e sincronizada com `settings.target_exam` no Supabase. Parâmetros de URL (`?track=` ou `?exam=`) em links diretos sincronizam a trilha ativa automaticamente.

### 2.4 Modelagem no Banco de Dados (Supabase PostgreSQL)

Nova migration: `supabase/migrations/20261209_study_tracks_and_italian.sql`

1. **Tabela `public.contents`**:
   - `study_track text not null default 'AI-200' check (study_track in ('AI-200', 'AI-103', 'ITALIANO'))`
   - `cefr_level text check (cefr_level in ('A0', 'A1', 'A2', 'B1', 'B2'))` (opcional; usado quando `study_track = 'ITALIANO'`)
   - Índice composto: `idx_contents_user_track_created on public.contents(user_id, study_track, created_at desc)`

2. **Tabela `public.flashcards`**:
   - `study_track text not null default 'AI-200' check (study_track in ('AI-200', 'AI-103', 'ITALIANO'))`
   - Atualização do `check` de `format`: `format in ('flip', 'multiple-choice', 'cloze')`
   - Nova coluna opcional `language_meta jsonb` para metadados linguísticos estruturados (`{ audioText, phoneticHint, literalTranslation, grammarNote, clozeAnswer, cefrLevel }`)
   - Índice composto: `idx_flashcards_user_track_state_next_review on public.flashcards(user_id, study_track, state, next_review)`

3. **Tabela `public.study_sessions`**:
   - `study_track text not null default 'AI-200' check (study_track in ('AI-200', 'AI-103', 'ITALIANO'))`
   - Índice composto: `idx_study_sessions_user_track_started_at on public.study_sessions(user_id, study_track, started_at desc)`

4. **Backfill Idempotente na Migration**:
   - Atualiza `contents.study_track = 'AI-103'` onde `'AI-103' = any(tags)` ou `title ~* 'ai[\s-]?103'` ou `'ai-103' = any(tags)`.
   - Atualiza `contents.study_track = 'ITALIANO'` onde `'italiano' = any(tags)` ou `title ~* 'italiano'`.
   - Propaga `flashcards.study_track` a partir de `contents.study_track` via `content_id`.
   - Propaga `study_sessions.study_track` a partir de `contents.study_track` via `content_id` (ou primeiro elemento de `content_ids`).
   - Dispara `notify pgrst, 'reload schema';` ao final.
   - **Segurança Extra na UI**: Na `Biblioteca`, cada card exibirá o badge da trilha atual e permitirá mover o material de uma trilha para outra (atualizando `contents.study_track` e `flashcards.study_track` em lote) caso algum conteúdo antigo precise de ajuste manual.

---

## 3. Pilar 2 — Estratégia Pedagógica Completa: Italiano do Absoluto Zero

### 3.1 Por que esta estratégia funciona para falantes de Português?

Português e Italiano compartilham origem românica com **~85% de transparência lexical**. Um estudante brasileiro saindo do zero absoluto **não deve** começar decorando listas isoladas de palavras soltas. A estratégia desenhada combina 4 pilares da ciência de aquisição de segunda língua (SLA):

1. **Input Compreensível Graduado ($i+1$, Stephen Krashen)**:
   - O cérebro adquire estrutura gramatical e vocabulário quando lê e ouve mensagens em que compreende ~80–90% do sentido pelo contexto e apenas 10–20% são elementos novos.
2. **Os Quatro Pilares de Paul Nation (*Four Strands*)**:
   - Equilíbrio entre **Input focado no significado** (leitura + escuta), **Aprendizagem focada na forma** (notas contrastivas rápidas), **Recuperação ativa** (cartões contextualizados) e **Fluência** (releitura rápida com áudio normal `1.0x`).
3. **Transferência Positiva + Alerta Ativo de Falsos Cognatos (PT-BR ↔ IT)**:
   - Em vez de ensinar do zero o que já é óbvio (*famiglia, ristorante, problema*), a leitura destaca **apenas o que muda** (artigos `il/lo/la/l'`, preposições articuladas `del/nel/al`, verbos irregulares de altíssima frequência `essere/avere/andare/fare`, fonética `ch/gh/gli/gn/sc/z` e armadilhas como *burro* = manteiga, *salire* = subir, *guardare* = olhar, *prendere* = pegar).
4. **Sentence Mining & Cloze Deletion no SM-2 (Piotr Wozniak / Anki)**:
   - Nunca criamos cards de `"casa = house"`. Todos os cards são **frases reais em contexto**, divididas em 3 formatos complementares no mesmo algoritmo SM-2.

### 3.2 Metodologia 40/60 no SafeZone (Fluxo da Sessão Diária)

| Etapa | Proporção | O que acontece na tela (`EstudoDiario.tsx`) | Objetivo Cognitivo |
| :--- | :--- | :--- | :--- |
| **Etapa 1: Leitura Graduada & Escuta** | **~40% do tempo** | Painel `ItalianReadingPanelStl` com micro-texto/diálogo dividido por sentenças, áudio `it-IT` (`1.0x` e `0.75x`), tradução oculta por padrão (revelada por frase/parágrafo com um clique), tabela de *chunks*, guia fonético e callout de Falsos Amigos PT-BR ↔ IT. | Decodificação ativa, associação som ↔ grafia, compreensão em contexto sem depender de tradução literal imediata. |
| **Etapa 2: Prática Contextual SM-2** | **~60% do tempo** | Fila de cartões com 3 formatos: **Cloze (40%)**, **Múltipla Escolha (35%)** e **Flip Contextual com Áudio (25%)**, avaliados na escala SM-2 (`1 Novamente`, `2 Difícil`, `3 Bom`, `4 Fácil`). | Recuperação ativa espaçada de estruturas, fixação de preposições/artigos/verbos e retenção de longo prazo. |

#### Detalhamento dos 3 Formatos de Cartão em Italiano

1. **Cloze Contextual (`format: 'cloze'` — Novo componente `ClozeCardStl`)**:
   - **Frente**: Frase em italiano com lacuna destacada (`"Io ___ un caffè, per favore."`) + dica semântica curta em PT-BR (`"verbo prendere / querer"`).
   - **Interação**: O usuário tenta recordar mentalmente (ou digitar opcionalmente para auto-checagem rápida) e pressiona `Espaço` ou clica em **"Mostrar resposta"**.
   - **Verso**: Frase completa destacada (`"Io prendo un caffè, per favore."`) + tradução natural em PT-BR + botão automático/manual de áudio `it-IT` + explicação gramatical breve.
   - **Avaliação**: Botões SM-2 padrão (`1..4`) com `previewReview`.

2. **Múltipla Escolha Contextual (`format: 'multiple-choice'` — Reutiliza `MultipleChoiceCard`)**:
   - Ideal para contrastar:
     - Artigos (`il`, `lo`, `la`, `l'`, `i`, `gli`, `le`);
     - Preposições articuladas (`al`, `nel`, `dal`, `sul`);
     - Escolha de auxiliar (`essere` vs `avere`);
     - Falsos cognatos (*salire*, *burro*, *imbarazzata*, *officina*).
   - Cada alternativa traz justificativa em português explicando por que está certa ou errada.

3. **Flip Contextual (`format: 'flip'`)**:
   - **80% Compreensão (A0/A1)**: Frase curta em italiano + botão de ouvir áudio `it-IT` -> Verso com tradução em PT-BR + nota fonética/cultural.
   - **20% Produção Guiada**: Situação/frase em PT-BR -> Verso com a construção natural em italiano + áudio `it-IT`.

### 3.3 Pronúncia Gratuita (`ttsService.ts`)

- Utiliza a **Web Speech API nativa do navegador (`window.speechSynthesis`)** — custo zero, sem API key extra e funcionando offline após carregar a página.
- Seleciona automaticamente a melhor voz `it-IT` disponível no sistema operacional (ex.: Microsoft Elsa/Isabella/Diego no Edge/Windows, Google Italiano no Chrome).
- Dois controles claros:
  - `🔊 Ouvir (1.0x)` — velocidade natural;
  - `🐢 Lento (0.75x)` — ideal para nível A0/A1 perceber consoantes duplas e finais vocálicos.
- **Fallback gracioso**: Se `speechSynthesis` não existir ou não houver voz `it-IT`, oculta/desabilita suavemente o botão com tooltip informativo e exibe sempre a `phoneticHint` (guia de pronúncia escrito para brasileiros, ex: *"chiamo → kiá-mo"*).

### 3.4 As 3 Fontes de Conteúdo para Italiano

1. **Trilha Guiada "Italiano do Zero" (`A0 → A1 → A2` — 18 Módulos na Home)**:
   - Substitui a seção "Trilha Oficial Azure" quando a trilha ativa é `ITALIANO`.
   - Exibe barra de progresso por nível (`A0`, `A1`, `A2`), módulo atual recomendado (ou módulo com maior número de erros/lapsos) e botão **"Gerar Aula do Módulo com IA"** (cria o `Content` com leitura graduada + 8–12 cartões mistos e salva no Supabase).
   - **Critério de domínio por módulo**: Módulo concluído quando possui `>= 5` cartões no estado `review` com `repetitions >= 2` no SM-2.

2. **Gerador de Textos/Diálogos Diários por IA (*Daily Italian Story* + *Vocabulary Recycling*)**:
   - Acessível direto na Home (`ItalianDashboardPanel`) e em `NovoConteudo`.
   - O usuário escolhe:
     - **Nível CEFR**: `A0` (Iniciante absoluto), `A1` (Básico), `A2` (Pré-intermediário), `B1` (Intermediário);
     - **Formato/Tema**: *Diálogo Cotidiano*, *Micro-história*, *Cultura & Cidades*, *Viagem & Restaurante* ou *Tema Livre*;
     - **Reciclagem Inteligente (Automática)**: O sistema consulta os últimos cartões de `study_track = 'ITALIANO'` com `lapses > 0` ou `state = 'relearning'` (até 5 termos/expressões) e instrui a IA a **incorporar essas palavras naturalmente** na nova história do dia! Assim o aluno vê exatamente os termos que errou em um contexto novo e vivo.

3. **Importação Livre (`/biblioteca/novo`)**:
   - Permite colar letras de músicas italianas, artigos fáceis, PDFs de cursos ou notas `.md` do NotebookLM marcando o campo de estudo como **Italiano** e selecionando o nível CEFR (`A0–B2`).

### 3.5 Currículo Completo da Trilha Guiada (`A0 → A1 → A2` — 18 Módulos)

| # | Nível | Módulo | Foco Comunicativo & Gramatical |
| :--- | :--- | :--- | :--- |
| 1 | **A0** | Sons do Italiano & Saudações | Regras `c/ci/ce/ch`, `g/gi/ge/gh`, `gli`, `gn`, `sc`; *Ciao, Buongiorno, Come stai?, Mi chiamo...* |
| 2 | **A0** | Pronomes & Verbo *Essere* (Ser/Estar) | *Io sono, tu sei, lui/lei è...*; nacionalidades, profissões e perguntas simples |
| 3 | **A0** | Verbo *Avere* & Números/Idade | *Io ho, tu hai...*; expressões com *avere* (*ho fame, ho sete, ho freddo*); números 0–100 |
| 4 | **A0** | Artigos Definidos e Indefinidos | Gênero e número; `il / lo / la / l' / i / gli / le` e `un / uno / una / un'` |
| 5 | **A0** | No Bar & No Restaurante | Pedidos educados (*Vorrei..., Prendo..., Il conto, per favore*); Falsos Cognatos alimentares (*burro, caldo, salire*) |
| 6 | **A1** | Verbos Regulares em `-ARE` | Presente do indicativo (*parlare, lavorare, mangiare, abitare*); negação com *non* |
| 7 | **A1** | Verbos Regulares em `-ERE` e `-IRE` | *Prendere, leggere, scrivere, dormire, capire (-isc-)* no presente |
| 8 | **A1** | Rotina Diária, Horas & Dias | Que horas são (*Che ore sono?*), partes do dia, advérbios de frequência (*sempre, spesso, mai*) |
| 9 | **A1** | Família, Casa & Possessivos | *Mio, tuo, suo, nostro*; uso obrigatório ou omitido do artigo antes de parentes |
| 10 | **A1** | Preposições Simples (`di, a, da, in, con, su, per, tra/fra`) | Direção, origem, localização e transporte (*vado a Roma, vengo da Milano, in treno*) |
| 11 | **A1** | Verbos Modais (`Volere, Potere, Dovere`) + `Andare` & `Fare` | Expressar desejo, possibilidade e obrigação; convites e respostas |
| 12 | **A1** | Compras, Roupas, Cores & Preços | *Quanto costa?, Posso provare?, Questo/Quello*, adjetivos e concordância |
| 13 | **A2** | Preposições Articuladas | Combinações (`del, al, dal, nel, sul`) em frases reais do dia a dia |
| 14 | **A2** | *Passato Prossimo* com *Avere* | Falar de eventos passados (*Ho mangiato, ho visto, ho fatto*); particípios irregulares principais |
| 15 | **A2** | *Passato Prossimo* com *Essere* | Verbos de movimento e estado (*Sono andato/a, sono stato/a*); concordância de gênero/número |
| 16 | **A2** | Verbos Reflexivos & Rotina Avançada | *Svegliarsi, alzarsi, vestirsi, divertirsi* no presente e no passado |
| 17 | **A2** | Pronomes Diretos e Indiretos (`lo, la, li, le / mi, ti, gli, le`) | Substituição natural em diálogos (*Lo compro, Ti chiamo dopo, Mi piace*) |
| 18 | **A2** | *Imperfetto* vs *Passato Prossimo* & Opiniões | Hábitos passados vs ações pontuais; conectar ideias (*perché, però, quindi, mentre*) |

---

## 4. Contratos TypeScript Propostos (`src/types/index.ts`)

```typescript
export type StudyTrackId = 'AI-200' | 'AI-103' | 'ITALIANO';
export type CefrLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2';

export interface ItalianParagraph {
  italian: string;
  portuguese: string;
  phoneticHint?: string;
}

export interface VocabularyItem {
  italian: string;
  portuguese: string;
  phonetic?: string;
  example?: string;
}

export interface StudyGuideSection {
  id?: string;
  title: string;
  content: string;
  executiveSummary?: string;
  azureScenario?: string;
  decisionCriteria?: string;
  gotchas?: string[];
  comparisonTable?: {
    title?: string;
    headers: string[];
    rows: string[][];
  };
  // Extensões opcionais para Italiano (retrocompatíveis com Azure)
  italianParagraphs?: ItalianParagraph[];
  vocabulary?: VocabularyItem[];
  grammarNotes?: string[];
  cognateTraps?: string[];
}

export type FlashcardFormat = 'flip' | 'multiple-choice' | 'cloze';

export interface FlashcardLanguageMeta {
  audioText?: string;
  phoneticHint?: string;
  literalTranslation?: string;
  grammarNote?: string;
  clozeAnswer?: string;
  cefrLevel?: CefrLevel;
}
```

---

## 5. Plano de Verificação Global

Ao término da implementação de todas as issues:
- **Linting**: `npm run lint` (0 erros / 0 avisos).
- **Build & Tipagem**: `npm run build` (`tsc -b && vite build` com 0 erros).
- **Grafo de Dependências**: `npm run graph:circular` (0 dependências circulares).
- **Testes Unitários**: `npm run test:unit` (cobrindo SM-2, `italianTrack`, parser de `cloze` e leitura bilingue).
- **Testes E2E Playwright**: `npm run test:e2e` (cobrindo isolamento total entre `AI-200`, `AI-103` e `ITALIANO`, criação/leitura bilingue e revisão `ClozeCardStl` no SM-2).
- **Governança**: Atualização completa de `AGENTS.md` (seções 5, 7, 8 e Histórico) e `README.md`.
