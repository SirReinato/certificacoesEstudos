import { expect, test, type Page } from '@playwright/test';

const today = '2026-12-09T15:00:00.000Z';
const yesterday = '2026-12-08T15:00:00.000Z';

interface MockContent {
  id: string;
  study_track: 'AI-200' | 'AI-103' | 'ITALIANO';
  cefr_level?: 'A0' | 'A1' | 'A2' | 'B1';
  title: string;
  type: 'text';
  source: { type: 'text' };
  tags: string[];
  flashcards_count: number;
  reviewed_count: number;
  mastery: number;
  study_guide: unknown[];
}

interface MockCard {
  id: string;
  content_id: string;
  study_track: 'AI-200' | 'AI-103' | 'ITALIANO';
  front: string;
  back: string;
  format: 'flip' | 'multiple-choice' | 'cloze';
  language_meta?: Record<string, unknown>;
  options?: Array<{ id: string; text: string; isCorrect: boolean }>;
  state: 'new' | 'learning' | 'review' | 'relearning';
  step_index: number;
  repetitions: number;
  last_reviewed: string | null;
  lapses: number;
  interval: number;
  next_review: string;
  created_at: string;
  importance: number;
}

async function mockTracksSupabase(page: Page, contents: MockContent[], cards: MockCard[]) {
  const user = {
    id: 'test-user',
    email: 'local@example.test',
    aud: 'authenticated',
    role: 'authenticated',
    app_metadata: {},
    user_metadata: {},
    created_at: yesterday,
  };
  const cardPatches: Array<Record<string, unknown>> = [];
  const sessions: Array<Record<string, unknown>> = [];

  await page.clock.setFixedTime(new Date(today));
  await page.addInitScript((u) => {
    localStorage.setItem(
      'sb-study-test-auth-token',
      JSON.stringify({
        access_token: 'test-token',
        refresh_token: 'test-refresh',
        token_type: 'bearer',
        expires_at: Math.floor(Date.now() / 1000) + 86400 * 30,
        user: u,
      })
    );
  }, user);

  await page.route('https://study-test.supabase.co/**', async (route) => {
    const request = route.request();
    const { pathname, searchParams: params } = new URL(request.url());
    const method = request.method();
    let json: unknown = [];

    if (pathname.endsWith('/auth/v1/user')) json = { user };

    if (pathname.endsWith('/rest/v1/settings')) {
      json = method === 'GET' ? { user_id: user.id, target_exam: 'AI-200' } : {};
    }

    if (pathname.endsWith('/rest/v1/contents')) {
      if (params.has('id')) {
        const id = params.get('id')!.replace('eq.', '');
        json = contents.find((c) => c.id === id) ?? null;
      } else {
        const track = params.get('study_track')?.replace('eq.', '');
        json = track ? contents.filter((c) => c.study_track === track) : contents;
      }
    }

    if (pathname.endsWith('/rest/v1/study_sessions')) {
      if (method === 'POST') {
        const id = `sess-${sessions.length + 1}`;
        sessions.push({ id, ...request.postDataJSON() });
        json = { id };
      } else if (method === 'PATCH') {
        const id = params.get('id')?.replace('eq.', '');
        const target = sessions.find((s) => s.id === id);
        if (target) Object.assign(target, request.postDataJSON());
      } else {
        const track = params.get('study_track')?.replace('eq.', '');
        json = track ? sessions.filter((s) => s.study_track === track) : sessions;
      }
    }

    if (pathname.endsWith('/rest/v1/flashcards')) {
      if (method === 'PATCH') {
        const patch = request.postDataJSON();
        cardPatches.push(patch);
        const id = params.get('id')?.replace('eq.', '');
        const found = cards.find((c) => c.id === id);
        if (found) Object.assign(found, patch);
      } else {
        const filtered = cards.filter((row) => {
          if (params.has('content_id') && params.get('content_id') !== `eq.${row.content_id}`) {
            return false;
          }
          if (params.has('study_track') && params.get('study_track') !== `eq.${row.study_track}`) {
            return false;
          }
          const stateFilter = params.get('state');
          if (stateFilter?.startsWith('eq.') && row.state !== stateFilter.slice(3)) return false;
          if (stateFilter?.startsWith('neq.') && row.state === stateFilter.slice(4)) return false;
          const nextReview = params.get('next_review');
          if (nextReview?.startsWith('lte.')) return row.next_review <= nextReview.slice(4);
          if (nextReview?.startsWith('gt.')) return row.next_review > nextReview.slice(3);
          return true;
        });
        json = filtered.slice(0, params.has('limit') ? Number(params.get('limit')) : undefined);
      }
    }

    await route.fulfill({ json, headers: { 'access-control-allow-origin': '*' } });
  });

  return { cardPatches, sessions };
}

test('alterna entre AI-200, AI-103 e Italiano isolando filas e exibindo painel de Italiano', async ({ page }) => {
  await mockTracksSupabase(
    page,
    [
      {
        id: 'c-200',
        study_track: 'AI-200',
        title: 'Contêineres no Azure',
        type: 'text',
        source: { type: 'text' },
        tags: ['AI-200'],
        flashcards_count: 1,
        reviewed_count: 0,
        mastery: 0,
        study_guide: [],
      },
      {
        id: 'c-103',
        study_track: 'AI-103',
        title: 'Agentes no Foundry',
        type: 'text',
        source: { type: 'text' },
        tags: ['AI-103'],
        flashcards_count: 1,
        reviewed_count: 0,
        mastery: 0,
        study_guide: [],
      },
    ],
    [
      {
        id: 'f-200',
        content_id: 'c-200',
        study_track: 'AI-200',
        front: 'Questão AI-200',
        back: 'Resposta AI-200',
        format: 'flip',
        state: 'new',
        step_index: 0,
        repetitions: 0,
        last_reviewed: null,
        lapses: 0,
        interval: 0,
        next_review: yesterday,
        created_at: yesterday,
        importance: 8,
      },
      {
        id: 'f-103',
        content_id: 'c-103',
        study_track: 'AI-103',
        front: 'Questão AI-103',
        back: 'Resposta AI-103',
        format: 'flip',
        state: 'new',
        step_index: 0,
        repetitions: 0,
        last_reviewed: null,
        lapses: 0,
        interval: 0,
        next_review: yesterday,
        created_at: yesterday,
        importance: 8,
      },
    ]
  );

  await page.goto('/');
  await expect(page.getByText(/Comece por Contêineres no Azure/i)).toBeVisible();
  await expect(page.getByRole('link', { name: 'Começar 1 questão' })).toBeVisible();

  await page.getByRole('group', { name: 'Campo de estudo ativo' }).getByRole('button', { name: /AI-103/i }).click();
  await expect(page.getByText(/Comece por Agentes no Foundry/i)).toBeVisible();

  await page.getByRole('group', { name: 'Campo de estudo ativo' }).getByRole('button', { name: /Italiano/i }).click();
  await expect(page.getByRole('heading', { name: /Trilha Guiada \(A0 → A2\)/i })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Texto Diário em Italiano com IA/i })).toBeVisible();
});

test('modo Italiano exibe leitura bilingue com tradução sob demanda e ClozeCardStl integrado ao SM-2', async ({ page }) => {
  const { cardPatches } = await mockTracksSupabase(
    page,
    [
      {
        id: 'it-mod-1',
        study_track: 'ITALIANO',
        cefr_level: 'A0',
        title: 'A0 · No Bar Italiano',
        type: 'text',
        source: { type: 'text' },
        tags: ['ITALIANO', 'A0'],
        flashcards_count: 1,
        reviewed_count: 0,
        mastery: 0,
        study_guide: [
          {
            title: 'Pedindo um café',
            content: 'Em um bar italiano, pedimos no balcão com educação.',
            italianParagraphs: [
              {
                italian: 'Buongiorno! Vorrei un caffè, per favore.',
                portuguese: 'Bom dia! Eu gostaria de um café, por favor.',
                phoneticHint: 'vorrei -> vor-rêi',
              },
            ],
            cognateTraps: ['"Burro" significa manteiga, e não o animal.'],
          },
        ],
      },
    ],
    [
      {
        id: 'it-card-1',
        content_id: 'it-mod-1',
        study_track: 'ITALIANO',
        front: 'Complete: Io ___ un caffè, per favore. (dica: pegar/pedir - prendere)',
        back: 'Io prendo un caffè, per favore. — Eu peço um café, por favor.',
        format: 'cloze',
        language_meta: {
          audioText: 'Io prendo un caffè, per favore.',
          clozeAnswer: 'prendo',
          phoneticHint: 'prên-do',
          cefrLevel: 'A0',
        },
        state: 'new',
        step_index: 0,
        repetitions: 0,
        last_reviewed: null,
        lapses: 0,
        interval: 0,
        next_review: yesterday,
        created_at: yesterday,
        importance: 9,
      },
    ]
  );

  await page.goto('/estudo?content=it-mod-1');
  await expect(page.getByRole('heading', { name: /Leitura Compreensível \(40%\)/i })).toBeVisible();
  await expect(page.getByText('Buongiorno! Vorrei un caffè, per favore.')).toBeVisible();
  await expect(page.getByText('Bom dia! Eu gostaria de um café, por favor.')).toBeHidden();

  await page.getByRole('button', { name: /Tradução/i }).click();
  await expect(page.getByText('Bom dia! Eu gostaria de um café, por favor.')).toBeVisible();

  await page.getByRole('button', { name: /Continuar prática \(60%\)/i }).click();
  await expect(page.getByText(/Lacuna Contextual/i)).toBeVisible();

  await page.getByLabel('Resposta da lacuna').fill('prendo');
  await page.getByRole('button', { name: /Mostrar resposta/i }).click();
  await expect(page.getByText('Resposta: prendo')).toBeVisible();
  await expect(page.getByText(/Você acertou a grafia!/i)).toBeVisible();

  await page.getByRole('button', { name: /Bom/i }).click();
  await expect(page.getByText(/Aguardando os próximos cartões/i)).toBeVisible();
  await page.getByRole('button', { name: /Encerrar por hoje/i }).click();
  await expect(page.getByRole('heading', { name: /Sessão finalizada!/i })).toBeVisible();
  expect(cardPatches.length).toBe(1);
  expect(cardPatches[0].state).toBe('learning');
});
