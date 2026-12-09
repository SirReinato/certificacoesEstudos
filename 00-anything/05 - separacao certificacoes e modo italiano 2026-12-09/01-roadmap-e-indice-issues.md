# Roadmap & Índice de Issues — Separação de Trilhas + Modo Italiano do Zero

* **Design Doc Base:** [00-design-doc-e-estrategia-pedagogica.md](./00-design-doc-e-estrategia-pedagogica.md)
* **Branch de Trabalho:** `feature/trilhas-estudo-e-modo-italiano`
* **Observação:** O Linear MCP atingiu o limite do plano gratuito; todas as issues estão documentadas localmente neste diretório em formato autossuficiente e copiável (Regra 3 do `AGENTS.md`).

---

## Ordem de Execução e Dependências

```mermaid
flowchart LR
    I1["ISSUE-01: Schema Supabase, Types & Storage"] --> I2["ISSUE-02: StudyTrackContext & TrackSwitcherStl"]
    I2 --> I3["ISSUE-03: Isolamento Dashboard, Biblioteca, Ingestão & Sessão"]
    I1 --> I4["ISSUE-04: Motor IA Italiano, 18 Módulos & Texto Diário"]
    I3 --> I5["ISSUE-05: TTS it-IT, Leitura Bilingue & ClozeCardStl"]
    I4 --> I5
    I4 --> I6["ISSUE-06: Painel Italiano na Home & Gerador Diário"]
    I5 --> I6
    I6 --> I7["ISSUE-07: Testes Unit/E2E & Governança AGENTS.md"]
```

---

## Tabela das 7 Issues

| Issue | Título Semântico | Arquivos Principais | Arquivo da Issue |
| :--- | :--- | :--- | :--- |
| **ISSUE-01** | `feat(db): isolar trilhas de estudo (AI-200, AI-103, ITALIANO) no Supabase, storage e contratos TypeScript` | `supabase/migrations/20261209_study_tracks_and_italian.sql`, `src/types/index.ts`, `src/storage/index.ts` | [ISSUE-01](./issues/ISSUE-01-schema-supabase-e-contratos-trilhas.md) |
| **ISSUE-02** | `feat(trilhas): criar StudyTrackContext e seletor global TrackSwitcherStl no Header e Sidebar` | `src/context/StudyTrackContext.tsx`, `src/components/layout/Header.tsx`, `Sidebar.tsx`, `MainLayout.tsx`, `src/App.tsx` | [ISSUE-02](./issues/ISSUE-02-contexto-global-e-seletor-trilhas-ui.md) |
| **ISSUE-03** | `feat(estudo): isolar filas SM-2, Dashboard, Biblioteca, NovoConteudo e Atividade pela trilha ativa` | `src/hooks/useStudySession.ts`, `src/hooks/index.ts`, `Dashboard.tsx`, `Biblioteca.tsx`, `NovoConteudo.tsx`, `EstudoDiario.tsx`, `Atividade.tsx` | [ISSUE-03](./issues/ISSUE-03-isolamento-dashboard-biblioteca-ingestao-sessao.md) |
| **ISSUE-04** | `feat(italiano-ia): implementar prompts CEFR A0-B1, currículo de 18 módulos e gerador de texto diário com reciclagem de erros` | `src/services/aiService.ts`, `src/services/italianTrack.ts`, `src/services/italianStudyService.ts` | [ISSUE-04](./issues/ISSUE-04-motor-ia-italiano-e-gerador-texto-diario.md) |
| **ISSUE-05** | `feat(italiano-ui): criar serviço Web Speech TTS (it-IT), painel de leitura bilingue e ClozeCardStl no EstudoDiario` | `src/services/ttsService.ts`, `src/components/study/ItalianReadingPanel.tsx`, `src/components/study/ClozeCard.tsx`, `src/pages/EstudoDiario.tsx` | [ISSUE-05](./issues/ISSUE-05-leitura-bilingue-tts-e-cloze-card.md) |
| **ISSUE-06** | `feat(italiano-home): integrar trilha guiada A0-A2 e gerador de leitura diária no Dashboard e NovoConteudo` | `src/components/dashboard/ItalianDashboardPanel.tsx`, `src/pages/Dashboard.tsx`, `src/pages/NovoConteudo.tsx` | [ISSUE-06](./issues/ISSUE-06-dashboard-italiano-trilha-e-gerador-diario.md) |
| **ISSUE-07** | `test(trilhas-italiano): validar isolamento de trilhas e modo Italiano com testes unitários/E2E e atualizar AGENTS.md` | `tests/unit/*.test.ts`, `tests/e2e/*.spec.ts`, `AGENTS.md`, `README.md` | [ISSUE-07](./issues/ISSUE-07-testes-e2e-unitarios-e-governanca-agents.md) |

---

## Regras de Execução por Issue
1. Cada issue deve ser implementada de forma atômica, validando `npm run lint` e `npm run build` ao final da etapa.
2. Novos componentes `styled-components` devem usar o sufixo `Stl` e **zero CSS cru** dentro de `src/`.
3. Realizar commit semântico (Conventional Commits) ao concluir cada issue e atualizar `AGENTS.md` na conclusão (ISSUE-07).
