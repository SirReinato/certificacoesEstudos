import { expect, test, type Page } from '@playwright/test';

const today = '2026-11-26T15:00:00.000Z';
const yesterday = '2026-11-25T15:00:00.000Z';
const tomorrow = '2026-11-27T15:00:00.000Z';

function card(id: string, front: string, fields = {}) {
  return {
    id, front, back: 'Explicação', content_id: 'tema', format: 'multiple-choice',
    repetitions: 0, last_reviewed: null, lapses: 0, interval: 0,
    next_review: yesterday, created_at: yesterday, importance: 5,
    options: [{ id: 'A', text: 'Opção correta', isCorrect: true }, { id: 'B', text: 'Outra opção', isCorrect: false }],
    ...fields,
  };
}

async function mockStudy(page: Page, cards: ReturnType<typeof card>[], guide: object[] = []) {
  const user = { id: 'test-user', email: 'local@example.test', aud: 'authenticated', role: 'authenticated', app_metadata: {}, user_metadata: {}, created_at: yesterday };
  const updates: Record<string, unknown>[] = [];
  const sessions: Record<string, unknown>[] = [];
  let rejectSessionUpdate = false;
  await page.clock.setFixedTime(new Date(today));
  await page.addInitScript(user => {
    localStorage.setItem('sb-study-test-auth-token', JSON.stringify({
      access_token: 'test-token', refresh_token: 'test-refresh', token_type: 'bearer',
      expires_at: Math.floor(Date.now() / 1000) + 86400 * 30, user,
    }));
  }, user);
  await page.route('https://study-test.supabase.co/**', async route => {
    const request = route.request();
    const { pathname, searchParams: params } = new URL(request.url());
    const method = request.method();
    let json: unknown = [];
    if (pathname.endsWith('/auth/v1/user')) json = { user };
    if (pathname.endsWith('/rest/v1/contents')) json = [{ id: 'tema', title: 'Azure', source: { type: 'text' }, study_guide: guide }];
    if (pathname.endsWith('/rest/v1/study_sessions')) {
      if (method === 'POST') {
        if (rejectSessionUpdate) {
          rejectSessionUpdate = false;
          return route.fulfill({ status: 500, json: { message: 'Falha simulada' } });
        }
        const id = String(sessions.length + 1);
        sessions.push({ id, ...request.postDataJSON() });
        json = { id };
      } else if (method === 'PATCH') {
        if (rejectSessionUpdate) {
          rejectSessionUpdate = false;
          return route.fulfill({ status: 500, json: { message: 'Falha simulada' } });
        }
        Object.assign(sessions.find(row => 'eq.' + row.id === params.get('id'))!, request.postDataJSON());
      } else {
        const orderField = params.get('order')?.split('.')[0];
        json = orderField
          ? [...sessions].sort((a, b) => String(b[orderField] ?? '').localeCompare(String(a[orderField] ?? '')))
          : sessions;
      }
    }
    if (pathname.endsWith('/rest/v1/flashcards')) {
      if (method === 'PATCH') {
        const patch = request.postDataJSON();
        updates.push(patch);
        Object.assign(cards.find(row => 'eq.' + row.id === params.get('id'))!, patch);
      } else {
        const rows = cards.filter(row => {
          if (params.has('content_id') && params.get('content_id') !== 'eq.' + row.content_id) return false;
          const rowState = (row as { state?: string }).state ?? (row.last_reviewed || row.repetitions > 0 || row.lapses > 0 ? 'review' : 'new');
          const stateFilter = params.get('state');
          if (stateFilter?.startsWith('eq.') && rowState !== stateFilter.slice(3)) return false;
          if (stateFilter?.startsWith('neq.') && rowState === stateFilter.slice(4)) return false;
          if (params.has('repetitions') && params.get('repetitions') !== 'eq.' + row.repetitions) return false;
          if (params.has('lapses') && params.get('lapses') !== 'eq.' + row.lapses) return false;
          if (params.get('last_reviewed') === 'is.null' && row.last_reviewed !== null) return false;
          if (params.has('or') && !(row.last_reviewed || row.repetitions > 0 || row.lapses > 0)) return false;
          const nextReview = params.get('next_review');
          if (nextReview?.startsWith('lte.')) return row.next_review <= nextReview.slice(4);
          if (nextReview?.startsWith('gt.')) return row.next_review > nextReview.slice(3);
          return true;
        });
        const order = params.get('order')?.split(',') ?? [];
        json = rows.sort((a, b) => {
          for (const expression of order) {
            const [field, direction] = expression.split('.');
            const key = field as keyof typeof a;
            const comparison = String(a[key]).localeCompare(String(b[key]), undefined, { numeric: true });
            if (comparison) return direction === 'desc' ? -comparison : comparison;
          }
          return 0;
        }).slice(0, params.has('limit') ? Number(params.get('limit')) : undefined);
      }
    }
    await route.fulfill({ json, headers: { 'access-control-allow-origin': '*' } });
  });
  return { updates, sessions, failNextSessionUpdate: () => { rejectSessionUpdate = true; } };
}

async function startTopic(page: Page) {
  await page.goto('/estudo?content=tema');
  await page.getByRole('button', { name: /iniciar revisão|começar questões|continuar questões/i }).first().click();
}

async function gradeGood(page: Page) {
  await page.getByRole('button', { name: /opção correta/i }).click();
  await page.getByRole('button', { name: /bom/i }).click();
}

test('Home abre a fila anunciada em um clique e mantém contadores e atividade', async ({ page }) => {
  await mockStudy(page, [
    card('1', 'Revisão pendente', { last_reviewed: yesterday, repetitions: 2 }),
    card('2', 'Questão nova de outro tema', { content_id: 'outro' }),
  ]);
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Atividade recente' })).toBeVisible();
  await expect(page.getByText('Flashcards gerados', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Começar 2 questões' }).click();
  await expect(page.getByRole('heading', { name: 'Revisão pendente' })).toBeVisible();
  await gradeGood(page);
  await expect(page.getByRole('heading', { name: 'Questão nova de outro tema' })).toBeVisible();
  await page.getByRole('button', { name: 'Encerrar por hoje' }).click();
  await page.getByRole('link', { name: 'Ver o próximo estudo' }).click();
  await expect(page).toHaveURL(/#proximo-estudo$/);
});

test('retoma o tema pelos vencidos em ordem e depois os inéditos', async ({ page }) => {
  await mockStudy(page, [
    card('1', 'Inédita', { created_at: '2026-11-26T14:00:00.000Z' }),
    card('2', 'Vencida recente', { next_review: today, last_reviewed: yesterday, repetitions: 1 }),
    card('3', 'Vencida mais antiga', { last_reviewed: yesterday, repetitions: 1 }),
    card('4', 'Erro futuro', { next_review: tomorrow, last_reviewed: yesterday, lapses: 1 }),
    card('5', 'Legado futuro', { next_review: tomorrow, repetitions: 2 }),
    card('6', 'Outro tema', { content_id: 'outro', last_reviewed: yesterday }),
  ]);
  await startTopic(page);
  await expect(page.getByRole('heading', { name: 'Vencida mais antiga' })).toBeVisible();
  await gradeGood(page);
  await expect(page.getByRole('heading', { name: 'Vencida recente' })).toBeVisible();
  await page.clock.setFixedTime(new Date(tomorrow));
  await startTopic(page);
  await expect(page.getByRole('heading', { name: 'Vencida recente' })).toBeVisible();
  await gradeGood(page);
  await expect(page.getByRole('heading', { name: 'Erro futuro' })).toBeVisible();
  await gradeGood(page);
  await expect(page.getByRole('heading', { name: 'Legado futuro' })).toBeVisible();
  await gradeGood(page);
  await expect(page.getByRole('heading', { name: 'Inédita' })).toBeVisible();
});

test('tema em dia mostra a próxima revisão e treino opcional preserva o agendamento', async ({ page }) => {
  const { updates } = await mockStudy(page, [card('1', 'Questão agendada', { last_reviewed: today, next_review: tomorrow, repetitions: 1 })]);
  await startTopic(page);
  await expect(page.getByRole('heading', { name: /revisões em dia/i })).toBeVisible();
  await expect(page.getByText(/próxima revisão/i)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Questão agendada' })).toHaveCount(0);
  await page.getByRole('button', { name: /praticar agora/i }).click();
  await expect(page.getByRole('heading', { name: 'Questão agendada' })).toBeVisible();
  await gradeGood(page);
  await expect(page.getByRole('heading', { name: 'Questão agendada' })).toHaveCount(0);
  expect(updates).toEqual([]);
});

test('revisão diária limita a fila e mantém o erro futuro fora', async ({ page }) => {
  await mockStudy(page, [
    ...Array.from({ length: 38 }, (_, index) => card('d' + index, 'Vencida ' + index, { last_reviewed: yesterday, repetitions: 1 })),
    ...Array.from({ length: 6 }, (_, index) => card('n' + index, 'Inédita ' + index)),
    card('1', 'Erro futuro', { next_review: tomorrow, last_reviewed: yesterday, lapses: 1 }),
  ]);
  await page.goto('/estudo');
  await page.getByRole('button', { name: /iniciar revisão/i }).click();
  await expect(page.getByRole('heading', { name: 'Vencida 0' })).toBeVisible();
  await expect(page.getByText('1 / 40', { exact: true })).toBeVisible();
});

test('tema sem cartões apresenta uma mensagem própria', async ({ page }) => {
  await mockStudy(page, []);
  await startTopic(page);
  await expect(page.getByRole('heading', { name: /nenhum flashcard para este conteúdo/i })).toBeVisible();
  await expect(page.getByRole('button', { name: /praticar agora/i })).toHaveCount(0);
});

test('erro retorna no mesmo dia e acerto inicial consolida após dez minutos', async ({ page }) => {
  const { updates } = await mockStudy(page, [card('1', 'Primeira'), card('2', 'Segunda')]);
  await page.clock.install({ time: new Date(today) });
  await startTopic(page);
  await page.getByRole('button', { name: /outra opção/i }).click();
  const wrong = page.getByRole('button', { name: /errei/i });
  await expect(wrong).toContainText('1 min');
  await wrong.click();
  await expect(page.getByRole('heading', { name: 'Segunda' })).toBeVisible();
  await gradeGood(page);
  await expect(page.getByRole('heading', { name: /aguardando/i })).toBeVisible();
  expect(updates[0]).toMatchObject({ state: 'learning', step_index: 0, interval: 0, lapses: 0 });
  await page.clock.fastForward(61_000);
  await expect(page.getByRole('heading', { name: 'Primeira' })).toBeVisible();
  await gradeGood(page);
  await expect(page.getByRole('heading', { name: /aguardando/i })).toBeVisible();
  await page.clock.fastForward(10 * 60_000);
  await expect(page.getByRole('heading', { name: 'Segunda' })).toBeVisible();
  await gradeGood(page);
  await expect.poll(() => updates[3]).toMatchObject({ state: 'review', step_index: 0, interval: 1 });
});

test('cartão em reaprendizado continua agendado após recarregar', async ({ page }) => {
  const { updates } = await mockStudy(page, [
    card('1', 'Questão de virar', { format: 'flip', state: 'review', last_reviewed: yesterday, repetitions: 2, interval: 6, ease_factor: 2.5 }),
  ]);
  await startTopic(page);
  await page.getByRole('button', { name: 'Virar card' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('button', { name: /novamente/i })).toContainText('10 min');
  await page.keyboard.press('1');
  await expect(page.getByRole('heading', { name: /aguardando/i })).toBeVisible();
  expect(updates[0]).toMatchObject({
    state: 'relearning',
    step_index: 0,
    next_review: '2026-11-26T15:10:00.000Z',
    interval: 1,
    ease_factor: 2.3,
    lapses: 1,
  });
  await startTopic(page);
  await expect(page.getByRole('heading', { name: 'Revisões em dia' })).toBeVisible();
  await page.clock.setFixedTime(new Date('2026-11-26T15:10:00.000Z'));
  await page.getByRole('button', { name: 'Verificar fila' }).click();
  await expect(page.getByText('Questão de virar', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Virar card' }).click();
  await page.getByRole('button', { name: /bom/i }).click();
  await expect.poll(() => updates[1]).toMatchObject({ state: 'review', interval: 1, ease_factor: 2.3 });
});

test('exibe passos Anki (6 min / 4 dias), gradua Easy e alterna escala de fonte', async ({ page }) => {
  const { updates } = await mockStudy(page, [
    card('1', 'Card novo flip', { format: 'flip' }),
  ]);
  await startTopic(page);

  const fontButton = page.getByRole('button', { name: /tamanho.*fonte/i });
  await expect(fontButton).toBeVisible();
  await fontButton.click();
  await expect(fontButton).toContainText('113%');
  await expect(page.locator('html')).toHaveCSS('font-size', '18px');
  await fontButton.click();
  await expect(fontButton).toContainText('125%');
  await expect(page.locator('html')).toHaveCSS('font-size', '20px');
  await fontButton.click();
  await expect(page.locator('html')).toHaveCSS('font-size', '16px');

  await page.getByRole('button', { name: 'Virar card' }).click();
  await expect(page.getByRole('button', { name: /novamente/i })).toContainText('1 min');
  await expect(page.getByRole('button', { name: /difícil/i })).toContainText('6 min');
  await expect(page.getByRole('button', { name: /bom/i })).toContainText('10 min');
  await expect(page.getByRole('button', { name: /fácil/i })).toContainText('4 dias');

  await page.getByRole('button', { name: /fácil/i }).click();
  await expect.poll(() => updates[0]).toMatchObject({ state: 'review', step_index: 0, interval: 4 });
});

test('encerra sessão parcial, exibe atividade e retoma a questão sem nota', async ({ page }) => {
  const { sessions, failNextSessionUpdate } = await mockStudy(page, [card('1', 'Primeira'), card('2', 'Sem nota')]);
  await startTopic(page);
  await gradeGood(page);
  await expect(page.getByRole('heading', { name: 'Sem nota' })).toBeVisible();
  await page.getByRole('button', { name: /opção correta/i }).click();
  await page.clock.setFixedTime(new Date('2026-11-26T15:02:05.000Z'));
  failNextSessionUpdate();
  await page.getByRole('button', { name: /encerrar por hoje/i }).click();
  await expect(page.getByRole('alert')).toContainText(/encerrar/i);
  await page.getByRole('button', { name: /encerrar por hoje/i }).click();
  await expect(page.getByRole('heading', { name: /sessão finalizada/i })).toBeVisible();
  expect(sessions[0]).toMatchObject({
    start_time: today, end_time: '2026-11-26T15:02:05.000Z',
    duration_minutes: 2, time_spent_seconds: 125, cards_reviewed: 1, cards_correct: 1, content_ids: ['tema'],
  });
  sessions.push({ id: 'legacy', start_time: tomorrow, started_at: yesterday, completed_at: today, time_spent_seconds: 86, cards_reviewed: 2, content_id: 'tema' });
  await page.goto('/atividade');
  await expect(page.getByText('Azure', { exact: true }).first()).toBeVisible();
  await expect(page.getByText('2m 5s')).toBeVisible();
  await expect(page.getByText(/^(2m 5s|1m 26s)$/)).toHaveText(['2m 5s', '1m 26s']);
  await startTopic(page);
  await expect(page.getByRole('heading', { name: 'Sem nota' })).toBeVisible();
});

test('salva a avaliação mesmo se a atualização inicial do histórico falhar e conclui a sessão', async ({ page }) => {
  const { updates, sessions, failNextSessionUpdate } = await mockStudy(page, [card('1', 'Última')]);
  await startTopic(page);
  failNextSessionUpdate();
  await page.getByRole('button', { name: /opção correta/i }).click();
  await page.getByRole('button', { name: /fácil/i }).click();
  await expect(page.getByRole('heading', { name: /sessão finalizada/i })).toBeVisible();
  expect(updates).toHaveLength(1);
  expect(sessions[0]).toMatchObject({ end_time: today, cards_reviewed: 1, cards_correct: 1, accuracy: 1 });
});

test('apostila permite navegar por teclado e iniciar questões no topo em tela móvel', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await mockStudy(page, [card('1', 'Questão prática')], [
    { title: 'Identidades', content: 'Primeiro parágrafo.\n\nSegundo parágrafo.', executiveSummary: 'Resumo de identidade.', azureScenario: 'Cenário com identidade gerenciada.', decisionCriteria: 'Use quando o serviço oferecer suporte.' },
    { title: 'Permissões', content: 'Texto legado.', gotchas: ['Pegadinha de prova.'], comparisonTable: { headers: ['Critério', 'Opção'], rows: [['Acesso', 'RBAC']] } },
  ]);
  await page.goto('/estudo?content=tema');
  const continueButton = page.getByRole('button', { name: /continuar questões/i });
  await expect(continueButton).toBeInViewport();
  await expect(page.getByText('Resumo de identidade.')).toBeVisible();
  await expect(page.getByText('Cenário com identidade gerenciada.')).toBeVisible();
  await expect(page.getByText('Use quando o serviço oferecer suporte.')).toBeVisible();
  const topicLink = page.getByRole('navigation', { name: /tópicos da apostila/i }).getByRole('link', { name: 'Permissões' });
  await topicLink.focus();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#topico-2$/);
  await expect(page.getByRole('heading', { name: 'Permissões' })).toBeInViewport();
  await expect(page.getByText('Texto legado.')).toBeVisible();
  await expect(page.getByText('Pegadinha de prova.')).toBeVisible();
  await expect(page.getByRole('table')).toBeVisible();
  await continueButton.click();
  await expect(page.getByRole('heading', { name: 'Questão prática' })).toBeVisible();
});

test('retomada oferece questões primeiro e permite reabrir a apostila com o tema em dia', async ({ page }) => {
  await mockStudy(page, [card('1', 'Questão futura', { last_reviewed: today, next_review: tomorrow, repetitions: 1 })], [
    { title: 'Identidades', content: 'Leitura que pode ser reaberta.' },
  ]);
  await page.goto('/estudo?content=tema');
  await expect(page.getByText('Leitura que pode ser reaberta.')).toHaveCount(0);
  await page.getByRole('button', { name: /continuar questões/i }).click();
  await expect(page.getByRole('heading', { name: /revisões em dia/i })).toBeVisible();
  await page.getByRole('button', { name: /ler apostila/i }).click();
  await expect(page.getByText('Leitura que pode ser reaberta.')).toBeVisible();
  await page.getByRole('button', { name: /continuar questões/i }).click();
  await expect(page.getByRole('heading', { name: /revisões em dia/i })).toBeVisible();
});
