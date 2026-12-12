# AGENTS.md — Diretrizes para IA e Agentes Autônomos (SafeZone Studies)

> **🤖 LEIA ISTO PRIMEIRO.** Este arquivo é a fonte da verdade absoluta e o ponto de entrada único e obrigatório para qualquer modelo de IA ou agente autônomo (Cursor, Claude, Gemini, Copilot, Codex, ChatGPT etc.) que for analisar, criar ou modificar código neste projeto.
>
> Ele documenta a arquitetura, convenções, stack técnica, regras de negócio, contratos de API, persistência, estrutura de pastas, regras operacionais, testes e segurança. Leia-o **integralmente** antes de inspecionar ou alterar qualquer arquivo.

---

## ⚠️ REGRAS OBRIGATÓRIAS (ARQUIVO, GIT, GESTÃO & ESTRUTURAÇÃO)

### 1. Toda alteração estrutural DEVE atualizar este `AGENTS.md` no mesmo commit/tarefa

Considera-se "alteração estrutural" qualquer uma das seguintes ações (lista não exaustiva):

* Criar, renomear, mover ou remover arquivos e pastas em `src/`, `server/`, `data/`, `public/` ou na raiz.
* Criar, modificar ou remover **páginas, rotas, componentes, hooks, services, storage, contratos em `src/types/` ou testes**.
* Adicionar, atualizar ou remover **dependências** ou scripts no `package.json`.
* Adicionar ou alterar **variáveis de ambiente** ou configurações do servidor (`server/index.mjs`) e Vite (`vite.config.ts`).
* Implementar ou alterar **regras de negócio** (ex: repetição espaçada SM-2, parsing de IA, ingestão de PDFs/links, migrações de schema SQLite).
* Adotar novas convenções de arquitetura, padrões de estilo, bibliotecas, regras de segurança ou fluxos de build.

**Como atualizar este arquivo após uma alteração estrutural:**
1. Atualize a seção correspondente neste documento (árvore de pastas, rotas, stack, modelos de dados, etc.).
2. Registre uma nova entrada na tabela de [Histórico de alterações deste arquivo](#-histórico-de-alterações-deste-arquivo) contendo data (`YYYY-MM-DD`) e resumo conciso do que mudou.
3. Se a alteração afetar a experiência direta do usuário ou a configuração do projeto, atualize também o `README.md`.

> ⛔ **Atenção:** Se uma IA finalizar uma tarefa estrutural sem atualizar este arquivo e seu histórico de alterações, **a tarefa é considerada incompleta e inválida**.

---

### 2. Fluxo obrigatório de Git: Nova Feature/Fix Branch + Push ao GitHub

Para garantir rastreabilidade, isolamento de escopo e facilidade em code reviews e auditorias:

* **NUNCA desenvolva ou commite diretamente na branch `main` (ou `master`) no dia a dia**.
* Toda nova implementação, melhoria, refatoração ou correção DEVE ser desenvolvida em uma branch dedicada:
  ```bash
  git checkout -b feature/nome-da-funcionalidade   # Para novas funcionalidades
  git checkout -b fix/nome-da-correcao            # Para correção de bugs
  git checkout -b refactor/nome-do-ajuste         # Para refatorações estruturais
  git checkout -b docs/nome-da-documentacao       # Para ajustes de documentação
  ```
* **Commits atômicos, granulares e semânticos (Conventional Commits)**:
  * Nunca crie commits genéricos ou vagos (como `"wip"`, `"update"`, `"ajustes"`, `"fix"`).
  * Use o padrão semântico: `feat:`, `fix:`, `refactor:`, `style:`, `docs:`, `chore:`, `test:`, `sec:`.
  * Descreva com clareza o escopo da alteração no título e, sempre que aplicável, inclua no corpo o *o quê* e o *porquê* da mudança.
* **Push obrigatório ao repositório remoto ao concluir**:
  ```bash
  git push -u origin <nome-da-branch>
  ```
  Isso viabiliza a criação imediata de Pull Requests e acompanhamento de versão.

---

### 3. Gestão e Decomposição de Demandas em Issues (Linear / MCP & Modo Copiável)

Sempre que uma nova atualização, funcionalidade ou refatoração for solicitada, o agente DEVE organizar o plano de execução em etapas antes ou durante o desenvolvimento:

1. **Decomposição em Etapas Lógicas e Funcionais**:
   * Divida a solicitação em issues granulares, sequenciais e independentes (ex: *Fase 1: Configuração do Serviço/API*, *Fase 2: Criação do Hook/Estado*, *Fase 3: Interface e Componentes*, *Fase 4: Rota e Validação Funcional E2E*).
   * Cada issue deve ser autossuficiente e conter:
     - **Título claro e semântico** (ex: `feat(estudo): aprimorar suporte a leitura prévia de apostilas`).
     - **Objetivo funcional**: o que essa etapa entrega e por que é necessária.
     - **Passo a passo técnico**: arquivos exatos a criar/alterar e bibliotecas envolvidas.
     - **Critérios de aceitação (DoD)**: como validar que a etapa foi concluída com sucesso.

2. **Criação de Issues com Linear MCP Ativo**:
   * Se o ambiente possuir a integração do **Linear via MCP** habilitada, o agente deve criar e registrar essas issues no projeto/time correspondente do Linear, associando labels e prioridades.

3. **Formato Copiável para Agentes Sem Linear MCP**:
   * Em todas as respostas ou documentações de planejamento, forneça também um bloco claro com o conteúdo exato da **atividade do momento** e das etapas seguintes.
   * Esse bloco deve ser estruturado de forma que o desenvolvedor possa simplesmente **copiar e colar o texto em outro agente ou modelo de IA que não tenha o Linear MCP ativo**, entendendo perfeitamente o contexto, restrições e código esperado sem instruções adicionais.

4. **Replanejamento e Adaptação Dinâmica**:
   * Se durante o desenvolvimento surgirem novos requisitos ou bloqueios técnicos, o agente DEVE **atualizar imediatamente as issues e etapas futuras**.

---

### 4. Proibição de Arquivos Markdown, Relatórios EGM e Testes na Raiz (`00-anything/`)

* **PROIBIDO** gerar, salvar ou descarregar arquivos de rascunho, drafts, specs temporárias, testes avulsos, relatórios de auditoria/crítica/síntese de agentes EGM (`critic_report.md`, `goldfish_review_report.md`, `implementation_readiness_report.md`, `intermediate_zoom_out_report.md`, `concepts_brief.md`, `design_draft.md` etc.) ou anotações na raiz do repositório.
* A raiz do repositório deve conter **exclusivamente** os arquivos de governança e configuração estruturais (`AGENTS.md`, `CLAUDE.md`, `GEMINI.md`, `README.md`, `package.json`, `vite.config.ts`, `tsconfig.json`, `.oxlintrc.json` e dotfiles essenciais).
* **Diretório Obrigatório (`00-anything/`)**: Todos os arquivos de ideação, design, reviews de EGM, relatórios de subagentes, artefatos de testes ou documentações exploratórias DEVEM ser alocados dentro do diretório `00-anything/` na raiz do projeto.
* **Padrão Obrigatório de Subpastas por Implementação**:
  ```text
  00-anything/{sequencial_2_digitos} - {nome-da-implementacao} {data-yyyy-mm-dd}/
  ```
  * Exemplo 1: `00-anything/01 - estudo guiado apostilas 2026-11-12/`
  * Exemplo 2: `00-anything/02 - otimizacao extracao pdf 2026-11-15/`
* **Isolamento Total do Escopo**: Todos os arquivos auxiliares produzidos por essa tarefa devem ser salvos exclusivamente dentro dessa subpasta correspondente.
* **Numeração Sequencial Contínua**: Verifique as subpastas já existentes em `00-anything/` e incremente o numeral sequencial de 2 dígitos (`01`, `02`, `03`...) em ordem cronológica crescente.

---

### 5. Regra de Fidelidade e Alinhamento com a Regra de Negócio (Anti-Alucinação)

Ao atuar no projeto **SafeZone Studies**:

* **NUNCA deduza ou altere o nicho do projeto de forma arbitrária**. Este projeto é especificamente um preparatório e gestor de estudos para certificações Microsoft Azure (**AI-200** e **AI-103**) **e** o módulo de aprendizado de idiomas **Italiano do Zero (`A0 → A2`)**, com isolamento estrito por `study_track`.
* **Respeite a arquitetura e fluxos existentes**:
  - A persistência oficial do projeto é em **Supabase BaaS (PostgreSQL + RLS + Supabase Auth por e-mail/senha)**.
  - Arquivos e apostilas são armazenados no Supabase Storage (bucket `study-assets`) com isolamento estrito via políticas `auth.uid() = user_id`.
  - Ingestão de notas Markdown (`.md`) do Google NotebookLM particionadas por tópicos e cabeçalhos (`#`, `##`, `###`).
  - Provedor de IA com Google Gemini (padrão) e conector para NVIDIA NIM (Llama 3.3 70B), sem dependência do legado OmniRoute.
  - O fluxo de estudo adota a **metodologia 30/70** nas certificações Azure (`AI-200` e `AI-103`: ~30% apostila com armadilhas e matrizes comparativas, ~70% questões práticas) e a **metodologia 40/60** no módulo `ITALIANO` (~40% leitura graduada $i+1$ com tradução sob demanda e pronúncia `it-IT`, ~60% cartões contextuais `cloze`, múltipla escolha e `flip`), ambos utilizando o algoritmo **SM-2** na escala nominal de 1 a 4.

---

### 6. Mapeamento de Arquitetura e Dependências (`madge` e `graphify`)

* **Mapeamento Contínuo**: O projeto conta com scripts de análise estática de dependências via `madge` e compatibilidade com `graphify` para manter a arquitetura visualizada e livre de ciclos.
* **Scripts no `package.json`**:
  - `npm run graph:generate`: Mapeia dependências completas do diretório `src/`.
  - `npm run graph:circular`: Identifica eventuais dependências circulares em `src/` (essencial para evitar problemas de HMR e travamentos).
  - `npm run graph:deps`: Resumo das dependências de `src/`.
* **Regra de Atualização e Higiene**:
  - Arquivos e pastas de saída como `graphify-out/` constam no `.gitignore` para evitar poluição do repositório.
  - Sempre que novos módulos estruturais forem criados em `src/`, valide a ausência de dependências circulares com `npm run graph:circular`.

---

## 1. Visão geral

**SafeZone Studies** é uma aplicação web completa voltada para a organização de materiais de estudo e preparação acelerada para exames de certificação Microsoft Azure (**AI-200** e **AI-103**).

* **Objetivo do projeto:** Permitir a importação ágil de notas estruturadas do Google NotebookLM (arquivos Markdown `.md`), PDFs, links ou textos, particionamento inteligente por cabeçalhos e tópicos, geração automatizada de apostilas teóricas (30%) com armadilhas de exame da Microsoft e matrizes comparativas de SKUs, e questões práticas (70%) em formato Anki e múltipla escolha via IA, além de sessões de estudo baseadas em repetição espaçada (SM-2) com isolamento multiusuário.
* **Público-alvo:** Estudantes, engenheiros e profissionais de tecnologia em preparação para certificações Microsoft Azure AI.
* **Modelo Arquitetural:** Single Page Application (SPA) reativa em React 19 servida pelo Vite 8, integrada diretamente ao Supabase BaaS (PostgreSQL com Row Level Security, Supabase Auth por e-mail/senha, Supabase Storage no bucket `study-assets`), com suporte a PWA (`vite-plugin-pwa`) para cache estático e offline.

---

## 2. Stack técnica

| Camada | Tecnologia | Observações |
| :--- | :--- | :--- |
| **Build & Dev Tool** | **Vite 8** | Servidor de desenvolvimento rápido, ESM nativo, proxy reverso `/api/nvidia` → `https://integrate.api.nvidia.com` |
| **Linguagem** | **TypeScript ~6.0 / JavaScript** | Tipagem estrita em contratos (`src/types/index.ts`) e ESM |
| **UI Framework** | **React 19** | Componentes funcionais, hooks nativos e React DOM |
| **Roteamento** | **React Router 7 (`react-router-dom`)** | Roteamento declarativo com `BrowserRouter`, rotas públicas (`/login`), rotas protegidas (`ProtectedRoute`) e `<MainLayout />` |
| **Estilização** | **styled-components v6** | **REGRA ESTRITA: ZERO CSS DENTRO DE `src/`**. Proibido importar `.css`, `.scss` em `src/`. Todo o reset, tokens e componentes visuais derivam do Design System centralizado em `src/theme/`. |
| **Nomenclatura de Estilos** | **Sufixo `Stl` Recomendado em novos componentes** | Componentes criados com styled-components devem preferencialmente adotar o sufixo `Stl` (ex: `MultipleChoiceCardStl`, `ExamTrapCalloutStl`, `DecisionMatrixStl`) para clareza visual. |
| **BaaS & Autenticação** | **Supabase (`@supabase/supabase-js`)** | Autenticação por e-mail e senha, JWT, perfis em `profiles` e isolamento estrito via RLS (`auth.uid() = user_id`) |
| **Persistência de Dados** | **PostgreSQL no Supabase** | Tabelas estruturadas (`profiles`, `contents`, `flashcards`, `study_sessions`, `settings`) com migração DDL em `supabase/migrations/` |
| **Armazenamento de Arquivos** | **Supabase Storage (`study-assets`)** | Upload de apostilas e PDFs originais em bucket privado com acesso controlado por usuário |
| **Keep-Alive BaaS** | **GitHub Actions (`supabase-keepalive.yml`)** | Disparo de ping a cada 48h para evitar a pausa de 72h no Supabase free tier |
| **Extração de Conteúdo** | **Markdown Parser & PDF.js (`pdfjs-dist`)** | Ingestão e chunking semântico de `.md` do NotebookLM por títulos (`#`, `##`, `###`) e extração client-side de PDFs |
| **IA & LLMs** | **Multi-Provider (Gemini + NVIDIA NIM)** | Google Gemini (padrão via API oficial) e conector OpenAI-compatible para NVIDIA NIM (`meta/llama-3.3-70b-instruct`). Suporte a OpenAI, Anthropic, Azure OpenAI e Ollama local. |
| **Algoritmo de Aprendizado** | **SM-2 (SuperMemo 2)** | Cálculo de repetição espaçada em `src/utils/sm2.ts` com 4 notas (`again`, `hard`, `good`, `easy`) |
| **Qualidade & Linting** | **Oxlint (`oxlint`)** | Linter ultrarrápido configurado em `.oxlintrc.json` |
| **Análise de Grafo** | **Madge / graphify** | Detecção de ciclos e visualização de dependências |
| **Testes Funcionais / E2E** | **Playwright (`@playwright/test`)** | Suíte de testes funcionais E2E com Chromium headless integrado |

---

## 3. Comandos principais

| Comando | Descrição |
| :--- | :--- |
| `npm install` | Instala todas as dependências do projeto |
| `npm run dev` | Inicia o servidor frontend Vite da aplicação (porta 5173) |
| `npm run build` | Compila o TypeScript (`tsc -b`) e gera o bundle de produção via Vite em `dist/` |
| `npm run preview` | Executa um servidor local servindo a pasta de produção `dist/` na porta 4173 |
| `npm run lint` | Executa a verificação estática de código com Oxlint |
| `npm run test:unit` | Executa a suíte unitária do motor Anki SM-2 (`node --test tests/unit/*.test.ts`) |
| `npm run test:e2e` | Executa a suíte de testes funcionais E2E com Playwright em modo headless |
| `npm run db:migrate-sqlite`| Executa a migração de dados do SQLite local legado (`data/safezone.db`) para o Supabase |
| `npm run graph:generate` | Gera o relatório de dependências de `src/` via Madge |
| `npm run graph:circular` | Varre `src/` em busca de dependências circulares |
| `npm run graph:deps` | Exibe o resumo quantitativo de dependências de `src/` |

### 3.1 Desenvolvimento Local (`npm run dev`)

O comando `npm run dev` inicia o servidor frontend Vite (`http://localhost:5173`), conectado diretamente ao Supabase BaaS (PostgreSQL + Auth + Storage) e com proxies opcionais configurados no `vite.config.ts` (ex: `/api/nvidia`). Em produção (Cloudflare Workers), as rotas `/api/ai/*` são atendidas por `server/worker-ai.mjs`.

---

## 4. Variáveis de ambiente e configuração

No deploy Cloudflare, `VITE_MANAGED_AI=true` seleciona `POST /api/ai/gemini` e `POST /api/ai/nvidia`. O Worker `server/worker-ai.mjs` valida o token em `/auth/v1/user` no Supabase, exige e-mail confirmado na lista `AI_ALLOWED_EMAILS`, limita requisições por usuário e lê `GEMINI_API_KEY` e `NVIDIA_API_KEY` como segredos de runtime. A rota `POST /api/ai/source` consulta apenas páginas Azure do Microsoft Learn para contas verificadas e aplica a mesma cota por usuário. A tela Configurações indica IA gerenciada e oculta campos de chave e endpoint quando não se aplicam. O build usa somente a configuração pública do Supabase (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) e o sinalizador de IA gerenciada.

* **Ambiente Client-Side (Vite)**:
  - Quaisquer variáveis expostas ao frontend devem utilizar o prefixo `VITE_` (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, `VITE_MANAGED_AI`).
* **Chaves de IA (modo BYOK / local)**:
  - Quando não está em modo gerenciado, chaves de API (Gemini, NVIDIA NIM, OpenAI, Anthropic, Azure OpenAI, Ollama) são configuradas pelo usuário na tela `/config` e persistidas na tabela `settings` do Supabase com isolamento por RLS (`(select auth.uid()) = user_id`).
  - **NUNCA** registre nem comite chaves de API, valores de `.env` locais ou dados confidenciais nos arquivos do repositório.

---

## 5. Estrutura de pastas, arquivos e rotas

```text
certificacoesEstudos/
├── 00-anything/               # Diretório OBRIGATÓRIO para drafts, specs, relatórios EGM e testes
│   └── 01 - .../              # Subpasta de isolamento por tarefa/implementação
├── data/                      # Banco de dados e armazenamento local (ignorado pelo Git)
│   ├── safezone.db            # Banco SQLite local
│   └── uploads/               # Arquivos PDF originais salvos por conteúdo
├── server/                    # Workers e APIs de borda (Cloudflare) + legado Node
│   ├── worker-ai.mjs          # Worker Cloudflare (/api/ai/gemini, /api/ai/nvidia, /api/ai/source)
│   ├── official-source.mjs    # Extrator oficial do Microsoft Learn
│   └── index.mjs              # Servidor Node/SQLite legado (usado apenas na migração local)
├── supabase/
│   └── migrations/            # Migrations SQL (schema, RLS initplan, índices, Anki SM-2)
├── public/                    # Assets estáticos e manifest do PWA (ícones, favicons)
├── tests/                     # Testes unitários (node:test) e fluxos E2E com Playwright
│   ├── unit/                  # Testes unitários (ex: sm2.test.ts)
│   └── e2e/                   # Especificações de rotas e fluxos críticos
├── AGENTS.md                  # Este arquivo (Diretrizes, governança e documentação viva para IAs)
├── CLAUDE.md, GEMINI.md       # Arquivos ponteiro leves redirecionando para AGENTS.md
├── .github/copilot-instructions.md # Ponteiro para GitHub Copilot
├── README.md                  # Visão geral e instruções para desenvolvedores humanos
├── package.json               # Dependências, scripts e metadados do projeto
├── vite.config.ts             # Configuração do Vite, PWA e proxy /api
├── tsconfig.json              # Configurações TypeScript
├── .oxlintrc.json             # Regras de linting do Oxlint
├── .gitignore                 # Arquivos ignorados (node_modules, data/*.db, data/uploads/, graphify-out/)
└── src/
    ├── main.tsx               # Bootstrap React com ThemeProvider, GlobalStyle e BrowserRouter
    ├── App.tsx                # Estrutura raiz e injeção de AppRoutes
    ├── routes/
    │   └── AppRoutes.tsx      # Configuração central de rotas com MainLayout
    ├── pages/                 # Telas da aplicação
    │   ├── Dashboard/         # Rota "/" — Visão geral, indicadores e metas
    │   ├── Biblioteca/        # Rota "/biblioteca" — Listagem, busca e gestão de conteúdos
    │   ├── NovoConteudo/      # Rota "/biblioteca/novo" — Ingestão de PDF, URL ou texto livre
    │   ├── EstudoDiario/      # Rota "/estudo" — Sessão de estudo (aceita ?content=<id>)
    │   ├── Configuracoes/     # Rota "/config" — Configuração de temas, metas, IA e backup
    │   └── Atividade/         # Rota "/atividade" — Histórico detalhado e métricas de desempenho
    ├── context/               # Contextos globais (AuthContext, StudyTrackContext)
    ├── components/            # Componentes visuais organizados por domínio
    │   ├── layout/            # MainLayout, Sidebar, Header (com TrackSwitcherStl)
    │   ├── dashboard/         # Mentoria, gráficos, OfficialStudy e ItalianDashboardPanel
    │   ├── study/             # ExamTrapCallout, DecisionMatrix, MultipleChoiceCard, ItalianReadingPanel, ClozeCard
    │   ├── flashcard/         # Cartão interativo, controles e visualizadores
    │   └── ui/                # Botões, modais, inputs, ícones SVG (Icons.tsx) e feedbacks
    ├── hooks/                 # Custom React Hooks
    │   ├── index.ts           # Barrel de hooks de biblioteca, ingestão, config e IA
    │   └── useStudySession.ts # Hook principal de estudo diário e repetição espaçada
    ├── services/              # Lógica de integração externa e regras de IA
    │   ├── contentIngestion.ts# Extração de PDF com PDF.js, web crawler e chunking
    │   ├── aiService.ts       # Orquestração de prompts (Azure 30/70 e Italiano 40/60) e balanceamento
    │   ├── aiMentorService.ts # Geração de insights personalizados de estudo
    │   ├── studyTrail.ts     # Recomendações por prova Azure (AI-200 / AI-103)
    │   ├── officialStudy.ts  # Curadoria e entrada de cartões confirmados na biblioteca
    │   ├── italianTrack.ts    # Currículo guiado de 18 módulos de Italiano (A0 -> A2)
    │   ├── italianStudyService.ts # Geração de aulas e Texto Diário com reciclagem de erros
    │   └── ttsService.ts      # Wrapper Web Speech API para pronúncia gratuita it-IT (1x / 0.75x)
    ├── storage/               # Cliente HTTP que consome a API /api
    │   ├── index.ts           # Métodos de CRUD para conteúdos, flashcards, sessões
    │   └── syncService.ts     # Sincronização e exportação/importação de backups
    ├── theme/                 # Design System centralizado styled-components
    │   ├── index.ts           # Barrel export do tema
    │   ├── tokens.ts          # Espaçamentos, raios, sombras, transições e fontes
    │   ├── colors.ts          # Paletas de cores para temas claro e escuro
    │   ├── typography.ts      # Escalas tipográficas
    │   ├── components.ts      # Tokens de botões, cards, badges e modais
    │   ├── GlobalStyle.ts     # Reset CSS e estilos base globais
    │   ├── ThemeProvider.tsx  # Context provider e hooks de tema
    │   └── themes/            # Definições de lightTheme e darkTheme
    ├── types/                 # Contratos TypeScript do projeto
    │   └── index.ts           # Interfaces de Content, Flashcard, StudySession, Exam etc.
    └── utils/                 # Funções utilitárias
        ├── sm2.ts             # Algoritmo de repetição espaçada SuperMemo-2
        └── uuid.ts            # Gerador de identificadores únicos
```

### 5.1 Arquivos Ponteiro Multi-IA (Zero Duplicação de Regras)

Para garantir consistência quando diferentes assistentes inspecionam o repositório:
* **`CLAUDE.md`**: Aponta para `AGENTS.md`.
* **`GEMINI.md`**: Aponta para `AGENTS.md`.
* **`.github/copilot-instructions.md`**: Aponta para `AGENTS.md`.

### 5.2 Sistema de Design e Tema (`src/theme/`)

* O sistema visual do SafeZone Studies é 100% gerenciado via `styled-components` através de `src/theme/`.
* Exporta temas completos (`lightTheme` e `darkTheme`), tokens estruturados (`spacing`, `radii`, `shadows`, `typography`) e configurações prontas para botões (`buttons.primary`, `buttons.secondary`, `buttons.outline`), inputs, cards, containers, badges, alertas e modais.
* **Proibido:** Importar CSS puro (`.css`, `.scss`) em componentes dentro de `src/`.

---

## 6. Arquitetura e fluxo de dados

O fluxo de dados da aplicação opera da seguinte maneira:

```text
React SPA (Frontend - Vite / Cloudflare Assets)
  │
  ├─ src/pages & components (code-splitting via React.lazy + Suspense)
  │    └─ src/hooks (useStudySession, useContentProcessor etc.)
  │         ├─ src/storage/index.ts (@supabase/supabase-js + RLS)
  │         │     └─ Supabase BaaS (PostgreSQL, Auth, Storage `study-assets`)
  │         └─ src/services/ (aiService, officialStudy, contentIngestion)
  │               └─ Cloudflare Worker (`server/worker-ai.mjs` em `/api/ai/*`)
```

### Princípios de Responsabilidade:
1. **Componentes/Páginas**: Cuidam exclusivamente da renderização visual e captura de eventos do usuário.
2. **Hooks**: Encapsulam a lógica de estado, seleções de cartões e transições de tela.
3. **Storage (`src/storage/index.ts`)**: Centraliza as chamadas ao Supabase (PostgreSQL e Storage), mantendo o frontend desacoplado de queries diretas.
4. **Migrations (`supabase/migrations/`)**: Controlam integridade relacional, políticas RLS (`(select auth.uid())`), índices e evolução do schema.
5. **AI Services (`src/services/`) & Worker (`server/worker-ai.mjs`)**: Processam PDFs/Markdown, geram apostilas e flashcards e validam sessões Supabase na borda.

---

## 7. Modelo de dados e persistência (Supabase PostgreSQL)

| Tabela / Recurso | Descrição | Onde é persistido |
| :--- | :--- | :--- |
| `profiles` | Perfis de usuário sincronizados via trigger `handle_new_user` | Supabase (`public.profiles`) |
| `contents` | Materiais de estudo (`study_track`, `cefr_level`, `title`, `chunks`, `study_guide`, `reviewed_count`, `mastery`, `last_studied`, `storage_path`) | Supabase (`public.contents`) |
| `flashcards` | Questões de revisão (`study_track`, `format` incluindo `cloze`, `language_meta`) com estado Anki SM-2 (`state`, `step_index`, `ease_factor`, `interval`, `repetitions`, `lapses`, `next_review`) | Supabase (`public.flashcards`) |
| `study_sessions` | Histórico de sessões por trilha (`study_track`), tempo investido e contagens (`cards_reviewed`, `cards_correct`, `cards_again`, `cards_hard`, `cards_good`, `cards_easy`) | Supabase (`public.study_sessions`) |
| `settings` | Preferências do usuário (tema, metas diárias, provedores de IA) | Supabase (`public.settings`) |
| `study-assets` | Bucket privado para PDFs originais isolados por `auth.uid()` | Supabase Storage |

---

## 8. Regras de negócio essenciais

1. **Ingestão de Conteúdos**:
   - PDFs de até 50 MB com texto selecionável são aceitos. O arquivo original é salvo em disco (`data/uploads/`), enquanto o texto extraído é fatiado em chunks e salvo no banco. (PDFs digitalizados sem OCR não extraem texto).
   - Links web utilizam prioritariamente o proxy `/api/fetch` do Vite em desenvolvimento, com fallbacks externos e tratamento de timeout (limite de 5 MB por página).
   - `useContentProcessor` salva o conteúdo, identifica o exame correspondente (AI-200 ou AI-103) e dispara a geração via IA; em caso de falha irreversível, tenta remover o conteúdo criado.
2. **Geração por Inteligência Artificial**:
   - `aiService` envia até 30 partes em chamadas sequenciais, com teto de 6000 caracteres de fonte por parte. Markdown de Italiano agrupa trechos consecutivos dentro desse teto para gerar a leitura e os cartões em uma chamada quando o material cabe em uma parte. Os trechos de ingestão por cabeçalho são preservados.
   - **Rotação e Fallback Multi-Provedor**: Quando chaves de Gemini e NVIDIA NIM estão configuradas (via Configurações ou `.env`), `aiService` alterna entre os modelos disponíveis em round-robin por chunk, aplica pausa entre requisições (`2,5s`) para permanecer dentro dos limites de RPM/TPM, coloca modelos com erro 429/503/timeout em cooldown temporário, desativa modelos 401/403/404 na sessão e faz fallback automático inclusive entre Google Gemini e NVIDIA NIM.
   - Na importação de Markdown em Italiano, o fallback tenta até três modelos disponíveis por parte e encerra com erro se eles falharem, sem aguardar modelos em cooldown.
   - O modelo gera:
     a) Uma **Apostila Estruturada (`studyGuide`)** com um conceito por tópico e parágrafos curtos. Os campos opcionais `executiveSummary`, `azureScenario` e `decisionCriteria` só são gerados com respaldo na fonte. Apostilas anteriores continuam válidas.
     b) Flashcards **exclusivamente no formato de questões** (até 50 questões práticas deduplicadas). Cartões teóricos são descartados em favor da apostila.
3. **Sessão de Estudo Guiada**:
   - Na primeira visita, conteúdos com apostila abrem na leitura com sumário por tópico, parágrafos e um atalho para as questões. Ao voltar a um tema com avaliações gravadas, a tela oferece as questões primeiro e permite reabrir a apostila.
   - Em seguida, o usuário pratica as questões nos flashcards. A proporção orientadora do sistema é de aproximadamente **30% de tempo de leitura para 70% de prática de questões** (meta orientadora, sem cronômetro punitivo).
   - A fila automática da revisão diária e por tema traz até 40 questões. Revisões vencidas vêm em ordem de vencimento, seguidas por inéditas em ordem de importância, criação e ID. Histórico, repetições ou lapsos identificam questões já avaliadas.
   - O destaque **Estudar agora** mostra a fila diária de até 40 questões e abre a primeira questão em um clique. A Home mantém os contadores e a atividade recente. A curadoria reutiliza um rascunho por usuário, exame e tema durante a navegação, com validade de até 24 horas. A leitura do Microsoft Learn é preparada em segundo plano e os cartões aguardam confirmação.
   - Um tema em dia informa a próxima revisão e oferece o treino extra **Praticar agora**, que preserva o agendamento dos cartões e fica fora do histórico de sessões.
   - **Encerrar por hoje** salva o início e o fim, o tempo em segundos, o tema da sessão focada e as contagens acumuladas no Supabase. A conclusão automática usa o mesmo fluxo e aguarda as etapas de aprendizagem. Sessões sem avaliação não geram histórico. A tela Atividade aceita os campos legados de sessão. As consultas de data, ordem e sequência usam `started_at` para preservar a data original das sessões migradas.
4. **Algoritmo de Repetição Espaçada (Anki SM-2)**:
   - Implementado em `src/utils/sm2.ts` com máquina de estados explícita (`new`, `learning`, `review`, `relearning`), `stepIndex`, `interval` (em dias), `easeFactor` (inicial `2.50`, piso `1.30`), passos de aprendizagem `[1, 10]` min, reaprendizagem `[10]` min, graduação em `1 dia` (`Good`) ou `4 dias` (`Easy`), monotonicidade (`Hard < Good < Easy`) e **Fuzz Factor** ao salvar revisões (`>= 2` dias), usando `previewReview` nos rótulos dos botões.
   - Atalhos de teclado: `Espaço` vira o cartão, teclas `1`, `2`, `3` e `4` acionam a avaliação (`again`, `hard`, `good`, `easy`).

---

## 9. Convenções de código e boas práticas

* **Nomenclatura Obrigatória de Styled-Components (Sufixo `Stl`)**:
  - Em novos componentes estilizados, utilize sempre o sufixo `Stl` (ex: `ContainerGeralStl`, `BotaoEstudoStl`, `CardHeaderStl`) para imediata diferenciação visual entre componentes React de lógica e nós estilizados.
* **Componentes e Arquivos**:
  - Componentes e Páginas em pastas dedicadas com `index.ts` ou arquivos nominais em **PascalCase** (`NovoConteudo.tsx`).
  - Hooks em `camelCase` com prefixo `use` (ex: `useStudySession.ts`).
  - Funções puras e utilitários em `camelCase`.
* **TypeScript Rigoroso**:
  - Mantenha `src/types/index.ts` sincronizado com qualquer modificação de campos em `contents`, `flashcards` ou `settings`.
  - Evite tipagens frouxas com `any`; prefira tipos discriminados e interfaces bem definidas.
* **Zero CSS cru em `src/`**:
  - É proibido criar ou importar arquivos `.css` dentro de `src/`. Utilize as constantes e componentes estilizados de `src/theme/`.
* **Git e Commits**:
  - Adote **Conventional Commits**: `feat:`, `fix:`, `refactor:`, `style:`, `docs:`, `chore:`, `test:`.
  - Commits granulares e atômicos.
  - Desenvolva sempre em branches dedicadas (`feature/`, `fix/`, `refactor/`, `docs/`) e faça push ao remoto.

---

## 10. Estratégia de Testes Funcionais & E2E (Playwright Inteligente)

Para garantir estabilidade sem onerar o ciclo de desenvolvimento, adotamos testes funcionais pontuais e inteligentes via Playwright.

### 1. Protocolo de Verificação Dinâmica da Máquina Atual

| Parâmetro | Detecção da Máquina Atual |
| :--- | :--- |
| **Sistema Operacional** | Windows 10/11 (PowerShell) |
| **Variável `PLAYWRIGHT_BROWSERS_PATH`** | `C:\Users\renato.lima\AppData\Local\ms-playwright` |
| **Componentes Validados no Ambiente** | `chromium-1254`, `chromium_headless_shell-1254`, `ffmpeg-1013`, `winldd-1007` |
| **Reutilização Global Ativa** | Sim (não requer downloads redundantes dentro de `node_modules`) |

### 2. Quando Criar ou Executar Testes Funcionais

* ❌ **NÃO criar testes funcionais para:**
  - Ajustes cosméticos em temas, cores ou espaçamentos.
  - Correção de textos estáticos ou pequenos ajustes de labels.
*  **É OBRIGATÓRIO criar ou executar testes funcionais quando:**
  - Alterar rotas mestras ou o `MainLayout` em `src/routes/AppRoutes.tsx`.
  - Alterar o fluxo de ingestão e upload de conteúdos em `src/pages/NovoConteudo/`.
  - Modificar o fluxo de sessões de estudo em `src/pages/EstudoDiario/` ou o hook `useStudySession`.
  - Alterar contratos persistentes da API em `server/index.mjs` e `src/storage/index.ts`.

---

## 11. Estratégia de Segurança (SAST & Proteção de Dados)

1. **Zero Segredos no Client-Side**:
   - Chaves privadas, tokens mestres e segredos de infraestrutura jamais devem ser injetados em arquivos de `src/` ou expostos em variáveis públicas do Vite.
2. **Prevenção de XSS**:
   - Higienize qualquer extração de páginas web (via Readability/Cheerio) antes de renderizar em tela.
   - Evite `dangerouslySetInnerHTML` sem prévia sanitização rigorosa.
3. **Auditoria Contínua**:
   - Execute `npm audit` ao adicionar novas dependências ao projeto.
   - Mantenha o linter (`npm run lint`) limpo antes de concluir qualquer tarefa.

---

## 12. Cuidados e armadilhas comuns

1. **Arquivos soltos na raiz**: Nunca salve drafts, specs, notas ou relatórios de subagentes/EGM na raiz do repositório. Utilize sempre `00-anything/{sequencial} - {nome} {data}/`.
2. **IndexedDB residual no código**: Não confunda referências antigas a IndexedDB em textos ou comentários; a persistência real é o SQLite em `data/safezone.db`.
3. **Dois hooks `useStudySession`**: Existe uma implementação dentro de `src/hooks/index.ts` e outra em `src/hooks/useStudySession.ts` (esta última usada por `EstudoDiario`). Os dois usam scheduleReview para calcular prazos em minutos e dias.
4. **Pasta de Uploads (`data/uploads/`)**: Os PDFs originais ficam armazenados em disco no servidor e são ignorados pelo Git. Ao resetar ou mover o banco via `DB_PATH`, verifique o diretório de uploads.
5. **Esquecer de atualizar este `AGENTS.md`**: Toda alteração estrutural exige atualização deste documento e registro na tabela de histórico abaixo.

---

## 13. Checklist para agentes ao finalizar uma tarefa

Antes de considerar qualquer tarefa ou resposta como concluída, o agente DEVE verificar e marcar os itens abaixo:

* [ ] **Isolamento de artefatos na raiz**: Nenhum rascunho, spec, teste temporário ou relatório EGM solto na raiz do repositório (todos salvos dentro de `00-anything/{sequencial} - {nome} {data}/`).
* [ ] **Respeito à regra de negócio**: Nenhuma suposição incorreta sobre o domínio do projeto (SafeZone Studies: preparação para Azure AI-200/AI-103).
* [ ] **Sufixo `Stl` adotado**: Novos componentes criados com styled-components possuem o sufixo `Stl` (ex: `ContainerGeralStl`, `BotaoAcaoStl`).
* [ ] **Zero CSS cru em `src/`**: Nenhum arquivo `.css` foi criado ou importado diretamente em `src/` (estilização 100% via `src/theme/`).
* [ ] **Integridade do roteamento**: O arquivo `src/routes/AppRoutes.tsx` e as telas associadas permanecem íntegros.
* [ ] **Qualidade de código validada**: `npm run lint` executado sem erros ou alertas graves.
* [ ] **Grafo de dependências verificado**: `npm run graph:circular` validado sem dependências circulares caso novos módulos tenham sido adicionados.
* [ ] **Segurança e dependências**: Zero segredos ou tokens commitados no código, e `npm audit` executado em caso de novas bibliotecas.
* [ ] **Este `AGENTS.md` atualizado**: As seções deste arquivo refletem a realidade atualizada do projeto.
* [ ] **Histórico registrado**: A alteração realizada foi registrada na tabela de **Histórico de alterações deste arquivo** abaixo.
* [ ] **Fluxo de Git respeitado**: O trabalho foi desenvolvido em branch dedicada (`feature/`, `fix/`, `refactor/` ou `docs/`), com commits semânticos no padrão Conventional Commits e push ao repositório remoto.

---

## 📜 Histórico de alterações deste arquivo

| Data | Responsável | Alteração Realizada |
| :--- | :--- | :--- |
| 2026-11-12 | Agente IA | Padronização integral do `AGENTS.md` com base no Modelo Base Universal (`g:\Meu Drive\(00- DOCUMENTOS)\08 - Modelos_IA\00 - Agents\Agents.md`): inclusão das 6 regras mandatórias (atualização contínua de documentação, fluxo estrito de Git em branches, decomposição de issues em formato copiável/Linear, diretório obrigatório `00-anything/`, fidelidade ao domínio SafeZone Studies e mapeamento com Madge/graphify), detalhamento completo da stack técnica (React 19, Vite 8, Node.js SQLite nativo), mapeamento da árvore real de arquivos, documentação do sistema de tema (`src/theme/`), estratégia inteligente de testes com Playwright (detecção de navegadores locais no Windows), estratégia de segurança SAST e checklist de encerramento de tarefas. |
| 2026-11-12 | Agente IA | Consolidação unificada de todo o contexto técnico, rotas da API, regras de ingestão e detalhes de negócio de `contextoIa/README.md` exclusivamente para este `AGENTS.md`. Remoção do diretório `contextoIa/` tornando `AGENTS.md` a única fonte da verdade do projeto. |
| 2026-11-12 | Agente IA | Implementação completa da reestruturação arquitetural (Fases 1 a 4 do design doc em `00-anything/01 - reestruturacao supabase md notebooklm 2026-11-12/reestruturacao_supabase_notebooklm_30_70.md`): migração para Supabase BaaS (PostgreSQL + RLS + Supabase Auth e Storage), ingestão semântica de notas Markdown (.md) do Google NotebookLM particionadas por títulos (#, ##, ###), suporte a NVIDIA NIM (Llama 3.3 70B via OpenAI-compatible proxy /api/nvidia) mantendo Google Gemini como padrão e descontinuando OmniRoute, metodologia de estudo 30/70 bifásica com componentes `ExamTrapCallout`, `DecisionMatrix` e `MultipleChoiceCard` integrados ao algoritmo SM-2 na escala nominal de 1 a 4, automação de keep-alive a cada 48h via GitHub Actions, script de migração SQLite legado `scripts/migrate-sqlite-to-supabase.mjs` e testes E2E com Playwright. |
| 2026-11-16 | Agente IA | Criação do template `.env.example` versionado e geração do arquivo `.env` local com as variáveis estruturadas do Supabase (`VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`) e provedores de IA (Gemini e NVIDIA NIM). |
| 2026-11-17 | Agente IA | Criação da migration incremental `supabase/migrations/20261117_align_columns.sql` e atualização de `20261112_init_schema.sql` e `src/storage/index.ts` para alinhar todas as colunas das tabelas (`tags`, `storage_path`, `difficulty`, `importance`, `study_sessions` e `settings`) com o Supabase PostgREST. |
| 2026-11-17 | Agente IA | Adição de `.npmrc` (`legacy-peer-deps=true`) para corrigir conflito ERESOLVE (`madge` vs `typescript@6`) no build da Vercel e criação de `vercel.json` com rewrites para SPA e proxy `/api/nvidia` em produção. |
| 2026-11-17 | Agente IA | Criação da identidade visual oficial SafeZone Studies (`public/favicon.svg`, `favicon-32x32.png`, `apple-touch-icon.png`, `pwa-192x192.png`, `pwa-512x512.png`, `pwa-maskable-512x512.png`), componente `src/components/ui/BrandLogo.tsx` (integrado em `Sidebar`, `Header` e `Login`) e ajuste completo do manifesto PWA/Workbox em `vite.config.ts` e `index.html`. |
| 2026-11-18 | Agente IA | Implementação de rotação de modelos, fallback cruzado entre Google Gemini e NVIDIA NIM (`providerKeys` em `src/types/index.ts`, `src/hooks/index.ts` e `src/pages/Configuracoes.tsx`), cooldown/pacing entre chunks em `src/services/aiService.ts` para respeitar limites de requisição em arquivos `.md` grandes e subdivisão de blocos gigantes em `chunkMarkdownByHeadings` (`src/services/contentIngestion.ts`). |
| 2026-11-18 | Agente IA | Atualização da lista ativa de modelos NVIDIA NIM (`google/gemma-4-31b-it`, `nvidia/nemotron-3.5-lightning-30b-a3b`, `mistralai/mistral-large-4-1t-a52b`, `z-ai/glm-5.3-flash`, etc.), remoção dos modelos Gemini/NVIDIA descontinuados (404/410) e desativação automática de modelos HTTP 410 na sessão. |
| 2026-11-26 | Agente IA | SIR-170: fila SM-2 por vencimento e histórico, treino extra sem reagendamento, testes Playwright com relógio controlado e servidor isolado. |
| 2026-11-26 | Agente IA | SIR-171: erros reapresentados uma vez na sessão, notas com intervalo calculado pelo SM-2 e proteção contra avaliações simultâneas. |
| 2026-11-26 | Agente IA | SIR-172: encerramento parcial e automático com resumo, nova tentativa em falha e histórico Supabase com duração em segundos e tema. |
| 2026-11-26 | Agente IA | SIR-173: geração de leitura curta com síntese, cenário Azure e critério de decisão opcionais, validada com fixtures para AI-200 e AI-103. |
| 2026-11-26 | Agente IA | SIR-174: sumário navegável, atalho de prática, retorno por histórico e leitura compatível com apostilas antigas e novas. |
| 2026-11-26 | Agente IA | SIR-172: ordenação do histórico e consultas por data usam o início original das sessões legadas. |
| 2026-11-26 | Agente IA | Adiciona rotas de IA gerenciada na Cloudflare com sessão Supabase, segredos de runtime e limite por usuário. Define Nemotron 3.5 Lightning como padrão NVIDIA após validação do endpoint. |
| 2026-11-26 | Agente IA | Restringe a IA gerenciada a contas Supabase com e-mail confirmado na lista privada do Worker. Corrige a configuração de builds de preview e mantém as credenciais fora dos previews automáticos. |

| 2026-12-02 | Agente IA | SIR-274. A Home prioriza a fila real em um único destaque Estudar agora e informa o horário da próxima revisão. |

| 2026-12-02 | Agente IA | SIR-275. Agenda aprendizagem e reaprendizagem em minutos no Supabase com next_review, last_reviewed e interval. Intervalo zero identifica o aprendizado inicial nas etapas em minutos. O histórico começa no primeiro cartão avaliado. |

| 2026-12-02 | Agente IA | A Home integra trilhas AI-200 e AI-103 com fontes Microsoft Learn, progresso por revisão e reforço baseado em questões distintas. |

| 2026-12-02 | Agente IA | Curadoria oficial usa POST /api/ai/source com domínio Microsoft Learn fixo, reutiliza provedores de IA e guarda cartões apenas após confirmação. |
| 2026-12-02 | Agente IA | A Home abre a fila diária em um clique, mantém atividade e contadores e prepara o próximo estudo oficial em segundo plano. |

| 2026-12-02 | Agente IA | A curadoria do Microsoft Learn passa a ler o corpo do artigo em páginas com titulo e texto em blocos separados. |
| 2026-12-08 | Agente IA | Fase 1 Anki SM-2: adiciona colunas `state` e `step_index` em `flashcards` (`supabase/migrations/20261208_anki_sm2_state.sql`), atualiza `Flashcard`/`storage` e adiciona controle de escala de fonte (`A+`) no `Header` via `ThemeProvider`. |
| 2026-12-08 | Agente IA | Fase 2 Anki SM-2: reescreve `src/utils/sm2.ts` com constantes padrão Anki, máquina de estados (`new`, `learning`, `review`, `relearning`), `applyFuzz`, `previewReview` e suíte unitária em `tests/unit/sm2.test.ts`. |
| 2026-12-08 | Agente IA | Fase 3 Anki SM-2: integra `state` e `previewReview` em `useStudySession`, `EstudoDiario`, `studyTrail` e `flashcardService.getStats`, priorizando cartões intra-dia vencidos. |
| 2026-12-08 | Agente IA | Fase 4 Anki SM-2: atualiza e amplia testes E2E em `tests/e2e/study-session.spec.ts` cobrindo passos `learning`/`relearning`, lapse em `review`, `Easy` direto e alternância de fonte (`A+`). |
| 2026-12-08 | Agente IA | Alinha `DEFAULT_EXAMS` (`AI-200` e `AI-103`) em `src/storage/index.ts` às trilhas oficiais vigentes de `studyTrail.ts`, removendo referências legadas (LUIS / Cognitive Search). |
| 2026-12-08 | Agente IA | Mapeia `last_studied` em `contents` e adiciona `contentService.refreshProgress` acionado nas revisões para atualizar `reviewedCount`, `mastery` e `lastStudied` na Biblioteca. |
| 2026-12-08 | Agente IA | Respeita `dailyGoal.newCardsLimit` em `useStudySession`, grava métricas granulares (`cardsHard`, `cardsGood`, `cardsEasy`) e corrige `getStreak()` para usar o calendário local. |
| 2026-12-08 | Agente IA | Otimiza políticas RLS com `(select auth.uid())`, cria índices em `study_sessions` (`20261208_rls_initplan_and_indexes.sql`) e atualiza `getDue`/`getNewCards`/`hasReviewed`/`getUpcoming` para filtrar por `state`. |
| 2026-12-08 | Agente IA | Adiciona code-splitting por rota (`React.lazy` + `Suspense`) em `AppRoutes.tsx` e remove 6 dependências sem uso do `package.json` (`dexie`, `idb`, `pdf-parse`, `@types/pdf-parse`, `cheerio`, `readability`). |
| 2026-12-08 | Agente IA | P3: adiciona script `npm run test:unit`, corrige avisos do `oxlint` em `AuthContext.tsx` e `Configuracoes.tsx` e sincroniza seções arquiteturais do `AGENTS.md` com Supabase/Cloudflare e Anki SM-2. |
| 2026-12-09 | Agente IA | Implementa redesign do shell (`Sidebar`, `Header` com breadcrumb, `MainLayout` com rodapé) e da página `Biblioteca` (KPIs em 5 colunas, filtros em pílula, visualização Grade/Lista, modais de edição/exclusão e `src/components/ui/Icons.tsx`). |
| 2026-12-09 | Agente IA | ISSUE-01 (Trilhas Isoladas + Italiano): adiciona migration `supabase/migrations/20261209_study_tracks_and_italian.sql` (`study_track` em `contents`/`flashcards`/`study_sessions`, `cefr_level`, formato `cloze`, `language_meta`, backfill e índices), atualiza `src/types/index.ts` e adiciona filtros por `studyTrack` e `contentService.moveTrack` em `src/storage/index.ts`. |
| 2026-12-09 | Agente IA | ISSUE-02 (Trilhas Isoladas + Italiano): cria `src/context/StudyTrackContext.tsx` (`STUDY_TRACKS`, `StudyTrackProvider`, `useStudyTrack`), integra em `src/App.tsx` e adiciona `TrackAccentBarStl`/`TrackSwitcherStl` no `Header`, além de exibição dinâmica da trilha ativa na `Sidebar` e `MainLayout`. |
| 2026-12-09 | Agente IA | ISSUE-03 (Trilhas Isoladas + Italiano): isola filas SM-2 e contadores por `studyTrack` em `useStudySession`, `useLibrary`, `useContentProcessor`, `Dashboard`, `EstudoDiario`, `Biblioteca` (com opção de mover trilha), `NovoConteudo` (seletor explícito de campo e nível CEFR) e `Atividade`. |
| 2026-12-09 | Agente IA | ISSUE-04 (Trilhas Isoladas + Italiano): adiciona `ITALIAN_SYSTEM_PROMPT`, `buildItalianContextPrompt`, `generateDailyItalianMaterial` e parsing de leitura bilingue/`cloze`/`languageMeta` em `src/services/aiService.ts`; cria currículo de 18 módulos em `src/services/italianTrack.ts` e gerador com reciclagem de erros em `src/services/italianStudyService.ts`. |
| 2026-12-09 | Agente IA | ISSUE-05 (Trilhas Isoladas + Italiano): cria `src/services/ttsService.ts` (Web Speech API `it-IT` em `1.0x`/`0.75x`), `src/components/study/ItalianReadingPanel.tsx` (leitura bilingue com tradução sob demanda, vocabulário e falsos cognatos) e `src/components/study/ClozeCard.tsx` (`ClozeCardStl` integrado ao SM-2), integrando metodologia 40/60 em `src/pages/EstudoDiario.tsx`. |
| 2026-12-09 | Agente IA | ISSUE-06 (Trilhas Isoladas + Italiano): cria `src/components/dashboard/ItalianDashboardPanel.tsx` (progresso `A0–A2` dos 18 módulos + gerador de Texto Diário com reciclagem de erros) e integra no `Dashboard.tsx` (quando `activeTrack === 'ITALIANO'`) e em `NovoConteudo.tsx`. |
| 2026-12-09 | Agente IA | ISSUE-07 (Trilhas Isoladas + Italiano): adiciona testes unitários (`tests/unit/italianTrack.test.ts`), testes E2E Playwright (`tests/e2e/study-tracks-and-italian.spec.ts`), atualiza documentação em `AGENTS.md` e `README.md` e valida bateria completa (`lint`, `build`, `graph:circular`, `test:unit`, `test:e2e`). |
| 2026-12-10 | Agente IA | Ajusta `useStudySession.ts` para liberar imediatamente cartões em `waiting` (`learning`/`relearning`) quando a fila principal zerar, evitando bloqueio na tela de espera ao final dos cartões do dia. |
| 2026-12-10 | Agente IA | Move o botão secundário `Encerrar por hoje` (`EndSessionBtnStl`) em `EstudoDiario.tsx` de baixo do flashcard para o cabeçalho da sessão, evitando cliques acidentais. |
| 2026-12-12 | Agente IA | Agrupa trechos de Markdown em Italiano para reduzir chamadas de IA, limita o fallback a três modelos por parte e valida os fluxos saudável e indisponível em Playwright. |
