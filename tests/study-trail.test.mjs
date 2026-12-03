import assert from 'node:assert/strict';
import test from 'node:test';
import { getStudyTrail } from '../src/services/studyTrail.ts';

test('keeps the first AI-200 topic until two cards have confirmed reviews', () => {
  const content = { id: 'acr', title: 'Azure Container Registry', source: {}, tags: [] };
  const card = { contentId: 'acr', tags: [], lapses: 0, repetitions: 2, lastReviewed: '2026-12-02T12:00:00Z' };
  const first = getStudyTrail('AI-200', [content], [card]);
  assert.equal(first.next.id, 'acr');
  const ready = getStudyTrail('AI-200', [content], [card, { ...card }]);
  assert.equal(ready.next.id, 'containers');
  assert.equal(ready.completed, 1);
});

test('requests reinforcement only after distinct cards have unresolved lapses', () => {
  const card = { contentId: 'acr', tags: ['azure-container-registry'], lapses: 1, repetitions: 0 };
  assert.equal(getStudyTrail('AI-200', [], [card]).difficulty, undefined);
  assert.equal(getStudyTrail('AI-200', [], [card, { ...card }]).difficulty.id, 'acr');
  assert.equal(getStudyTrail('AI-103', [], [card, { ...card }]).next.id, 'foundry');
});
