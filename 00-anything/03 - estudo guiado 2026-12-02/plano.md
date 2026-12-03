# Plano de estudo guiado

Executar em ordem na branch feature/estudo-guiado, com um commit por entrega. Usar Supabase, React e styled-components existentes.

1. SIR-274. Em src/pages/Dashboard.tsx apresentar um único destaque de estudo, com prazo, próxima ação e link. Usar a fila real e cobrir com Playwright os estados com e sem pendências.
2. SIR-275. Em src/utils/sm2.ts, src/hooks/useStudySession.ts, src/pages/EstudoDiario.tsx e src/storage/index.ts, persistir aprendizado e reaprendizado intradiários e verificar com relógio controlado. Preservar cartões legados e histórico.
3. Issue cadastrável no Linear. feat(trilha): recomendar a próxima habilidade oficial. Vincular a trilha ao guia do exame e à prática, mostrar fonte e avançar após acerto em dias distintos.
4. Issue cadastrável no Linear. feat(curadoria): preparar reforço oficial. Preparar leitura e exercício a partir de páginas do Microsoft Learn, sugerir até três cartões distintos com fontes e persistir somente mediante confirmação.

Validar lint, build, testes e ciclos. Publicar a branch para revisão e deixar o Vite local ativo. O Linear aceitou as duas primeiras issues e atingiu o limite do plano.
