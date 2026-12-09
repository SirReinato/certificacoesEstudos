import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { getItalianTrail, ITALIAN_MODULES } from '../../src/services/italianTrack.ts';
import type { Content, Flashcard } from '../../src/types';

const NOW = '2026-12-09T12:00:00.000Z';

function makeContent(overrides: Partial<Content> = {}): Content {
  return {
    id: 'c-1',
    studyTrack: 'ITALIANO',
    cefrLevel: 'A0',
    title: 'A0 · Sons do Italiano & Saudações',
    type: 'text',
    source: { type: 'text' },
    tags: ['ITALIANO', 'A0', 'italiano-mod-a0-01-sons-saudacoes'],
    flashcardsCount: 0,
    reviewedCount: 0,
    mastery: 0,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

function makeCard(overrides: Partial<Flashcard> = {}): Flashcard {
  return {
    id: 'f-1',
    contentId: 'c-1',
    studyTrack: 'ITALIANO',
    front: 'Ciao! Come stai?',
    back: 'Oi! Como você está?',
    format: 'flip',
    tags: ['italiano'],
    state: 'new',
    stepIndex: 0,
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    nextReview: NOW,
    lapses: 0,
    createdAt: NOW,
    updatedAt: NOW,
    ...overrides,
  };
}

describe('Trilha Guiada de Italiano (A0 -> A2)', () => {
  it('possui exatamente 18 módulos distribuídos entre A0 (5), A1 (7) e A2 (6)', () => {
    assert.equal(ITALIAN_MODULES.length, 18);
    assert.equal(ITALIAN_MODULES.filter((m) => m.level === 'A0').length, 5);
    assert.equal(ITALIAN_MODULES.filter((m) => m.level === 'A1').length, 7);
    assert.equal(ITALIAN_MODULES.filter((m) => m.level === 'A2').length, 6);
  });

  it('ignora materiais e cartões de outras trilhas (AI-200 / AI-103)', () => {
    const azureContent = makeContent({
      id: 'az-1',
      studyTrack: 'AI-200',
      title: 'Azure Containers',
      tags: ['AI-200'],
    });
    const azureCards = Array.from({ length: 6 }, (_, i) =>
      makeCard({
        id: `az-f-${i}`,
        contentId: 'az-1',
        studyTrack: 'AI-200',
        state: 'review',
        repetitions: 3,
        lastReviewed: NOW,
      })
    );

    const trail = getItalianTrail([azureContent], azureCards);
    assert.equal(trail.completed, 0);
    assert.equal(trail.currentLevel, 'A0');
    assert.equal(trail.next?.id, ITALIAN_MODULES[0].id);
  });

  it('marca o módulo como dominado com >= 5 cartões confirmados e detecta dificuldade por lapsos', () => {
    const mod1 = ITALIAN_MODULES[0];
    const mod2 = ITALIAN_MODULES[1];
    const contents = [
      makeContent({ id: 'c-mod1', tags: [`italiano-mod-${mod1.id}`] }),
      makeContent({ id: 'c-mod2', title: mod2.title, tags: [`italiano-mod-${mod2.id}`] }),
    ];

    const confirmedMod1 = Array.from({ length: 5 }, (_, i) =>
      makeCard({
        id: `m1-${i}`,
        contentId: 'c-mod1',
        state: 'review',
        repetitions: 2,
        lastReviewed: NOW,
      })
    );

    const weakMod2 = [
      makeCard({ id: 'm2-1', contentId: 'c-mod2', lapses: 2, repetitions: 1 }),
      makeCard({ id: 'm2-2', contentId: 'c-mod2', lapses: 1, repetitions: 0 }),
    ];

    const trail = getItalianTrail(contents, [...confirmedMod1, ...weakMod2]);
    assert.equal(trail.completed, 1);
    assert.equal(trail.modules[0].mastered, true);
    assert.equal(trail.next?.id, mod2.id);
    assert.equal(trail.difficulty?.id, mod2.id);
    assert.equal(trail.byLevel[0].completed, 1);
  });
});
