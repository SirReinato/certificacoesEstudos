# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.

## Fila de estudo do SafeZone Studies

A revisão diária e a prática por tema colocam as questões vencidas antes das inéditas, com até 40 questões por sessão. Quando todas as questões do tema estão agendadas para o futuro, a tela mostra a próxima revisão. **Praticar agora** abre um treino extra sem alterar o agendamento ou o histórico.

Execute `npm run test:e2e` para verificar o fluxo no Chromium. A suíte usa um servidor Vite local exclusivo na porta 55173 e simula o Supabase no fluxo de estudo.

Uma questão marcada como **Errei** ou **Novamente** volta uma vez no fim da sessão. Os botões de nota mostram o intervalo calculado pelo SM-2. Você pode encerrar a prática mesmo com questões pendentes.

Use **Encerrar por hoje** para salvar uma sessão parcial. O histórico em **Atividade** mostra o tema, a duração e as contagens. Uma pergunta aberta sem avaliação continua disponível na próxima sessão.

As novas apostilas são geradas em tópicos curtos. Quando a fonte traz os detalhes necessários, cada tópico pode incluir uma síntese, um cenário Azure e um critério de decisão para a prova. As apostilas anteriores continuam disponíveis.

O sumário da apostila abre seções individuais, e **Continuar questões** fica no início da leitura. Depois da primeira avaliação no tema, você pode acessar as questões diretamente ou selecionar **Ler apostila**.

## IA no deploy Cloudflare

O build usa `VITE_MANAGED_AI=true`, `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`. O Worker usa o mesmo projeto Supabase para validar a sessão e guarda `GEMINI_API_KEY` e `NVIDIA_API_KEY` em Secrets. Configure os segredos no ambiente em que a versão será publicada. Cadastre `AI_ALLOWED_EMAILS` como segredo com os e-mails autorizados separados por vírgula. O Worker só autoriza e-mails confirmados pelo Supabase e bloqueia toda geração gerenciada se a lista estiver vazia. Rode `node --test tests/worker-ai.test.mjs` para testar o contrato das rotas.

Na Home, **Estudar agora** mostra por qual material começar, o total de questões e uma estimativa de tempo. O botão abre a primeira questão da fila diária em um clique. O horário da próxima revisão, os contadores e a atividade recente continuam na Home.

Cartões novos voltam em 1 minuto após erro ou 10 minutos após Bom. Erros em cartões de revisão voltam em 10 minutos. O agendamento usa as datas já armazenadas pelo Supabase.

A trilha da Home começa pela AI-200 e permite selecionar a AI-103. Com a IA disponível, a Home prepara uma leitura do Microsoft Learn em segundo plano enquanto você pratica. Ao terminar, **Ver o próximo estudo** leva de volta à leitura preparada. A preparação usa o corpo do artigo oficial, inclusive quando o Microsoft Learn apresenta o título em um bloco separado. Os cartões sugeridos entram na biblioteca após sua confirmação.

A trilha AI-200 segue a sequência de contêineres, dados vetoriais, segurança, observabilidade e mensageria. Um tema avança após duas questões dele chegarem à segunda revisão espaçada. Os temas são uma seleção guiada, com acesso ao guia completo do exame.

**Preparar reforço com IA** consulta a fonte oficial da habilidade, usa o provedor já configurado e apresenta até três cartões. Os cartões entram na biblioteca somente ao salvar. Sem IA, a leitura e o exercício continuam disponíveis.

## Trilhas Isoladas & Modo Italiano do Zero (`A0 → A2`)

O SafeZone Studies separa explicitamente cada campo de estudo através do seletor global no cabeçalho (`AI-200`, `AI-103` e `ITALIANO`), isolando filas SM-2, biblioteca, métricas e histórico no Supabase via `study_track`:

- **Certificações Azure (`AI-200` e `AI-103`)**: Metodologia **30/70** com apostilas, armadilhas de prova, matrizes comparativas e curadoria oficial do Microsoft Learn.
- **Italiano do Zero (`ITALIANO`)**: Metodologia **40/60** com leitura graduada bilingue ($i+1$, tradução oculta sob demanda), pronúncia gratuita `it-IT` (`1.0x` e `0.75x` via Web Speech API), guia fonético para falantes de português, alertas de falsos cognatos, cartões `cloze` contextuais no SM-2, trilha guiada de 18 módulos (`A0 → A1 → A2`) e gerador de **Texto Diário com IA** que recicla termos com erros recentes.

Ao importar um Markdown na trilha **Italiano**, os tópicos curtos são agrupados para gerar a leitura e os cartões juntos. Arquivos maiores são processados em partes. Se os modelos disponíveis falharem, a importação encerra após até três tentativas de modelo por parte.
