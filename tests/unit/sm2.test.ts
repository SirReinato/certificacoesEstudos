import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  ANKI_DEFAULTS,
  applyFuzz,
  formatReviewInterval,
  previewReview,
  resolveCardState,
  scheduleReview,
  type CardSchedulingInput,
} from '../../src/utils/sm2.ts';

const NOW = new Date('2026-12-08T12:00:00.000Z');

function makeCard(overrides: Partial<CardSchedulingInput> = {}): CardSchedulingInput {
  return {
    state: 'new',
    stepIndex: 0,
    interval: 0,
    easeFactor: ANKI_DEFAULTS.startingEase,
    repetitions: 0,
    lapses: 0,
    nextReview: NOW.toISOString(),
    lastReviewed: undefined,
    ...overrides,
  };
}

describe('Anki SM-2 Engine', () => {
  it('usa todas as constantes padrão do Anki', () => {
    assert.deepEqual(ANKI_DEFAULTS.learningSteps, [1, 10]);
    assert.deepEqual(ANKI_DEFAULTS.relearningSteps, [10]);
    assert.equal(ANKI_DEFAULTS.graduatingInterval, 1);
    assert.equal(ANKI_DEFAULTS.easyInterval, 4);
    assert.equal(ANKI_DEFAULTS.startingEase, 2.5);
    assert.equal(ANKI_DEFAULTS.minEase, 1.3);
    assert.equal(ANKI_DEFAULTS.hardIntervalMultiplier, 1.2);
    assert.equal(ANKI_DEFAULTS.easyBonus, 1.3);
    assert.equal(ANKI_DEFAULTS.intervalModifier, 1.0);
    assert.equal(ANKI_DEFAULTS.newIntervalOnLapse, 0.0);
  });

  describe('Fase NEW e LEARNING', () => {
    it('Again volta para LEARNING stepIndex 0 (1 min) sem incrementar lapses', () => {
      const card = makeCard({ state: 'learning', stepIndex: 1 });
      const res = scheduleReview(card, 'again', { now: NOW });
      assert.equal(res.label, '1 min');
      assert.equal(res.update.state, 'learning');
      assert.equal(res.update.stepIndex, 0);
      assert.equal(res.update.interval, 0);
      assert.equal(res.update.lapses, 0);
      assert.equal(res.update.easeFactor, 2.5);
      assert.equal(res.update.nextReview, '2026-12-08T12:01:00.000Z');
    });

    it('Hard no stepIndex 0 usa média dos dois primeiros passos (6 min) e no stepIndex 1 repete o passo atual (10 min)', () => {
      const step0 = scheduleReview(makeCard({ state: 'new', stepIndex: 0 }), 'hard', { now: NOW });
      assert.equal(step0.label, '6 min');
      assert.equal(step0.update.state, 'learning');
      assert.equal(step0.update.stepIndex, 0);

      const step1 = scheduleReview(makeCard({ state: 'learning', stepIndex: 1 }), 'hard', { now: NOW });
      assert.equal(step1.label, '10 min');
      assert.equal(step1.update.state, 'learning');
      assert.equal(step1.update.stepIndex, 1);
    });

    it('Good avança stepIndex (10 min) e depois gradua para REVIEW com 1 dia', () => {
      const step0 = scheduleReview(makeCard({ state: 'new', stepIndex: 0 }), 'good', { now: NOW });
      assert.equal(step0.label, '10 min');
      assert.equal(step0.update.state, 'learning');
      assert.equal(step0.update.stepIndex, 1);
      assert.equal(step0.update.interval, 0);

      const graduated = scheduleReview(
        makeCard({ state: step0.update.state, stepIndex: step0.update.stepIndex, repetitions: 0 }),
        'good',
        { now: NOW }
      );
      assert.equal(graduated.label, '1 dia');
      assert.equal(graduated.update.state, 'review');
      assert.equal(graduated.update.stepIndex, 0);
      assert.equal(graduated.update.interval, 1);
      assert.equal(graduated.update.repetitions, 1);
      assert.equal(graduated.update.nextReview, '2026-12-09T12:00:00.000Z');
    });

    it('Easy pula todos os passos e gradua direto para REVIEW com 4 dias', () => {
      const res = scheduleReview(makeCard({ state: 'new', stepIndex: 0 }), 'easy', { now: NOW });
      assert.equal(res.label, '4 dias');
      assert.equal(res.update.state, 'review');
      assert.equal(res.update.stepIndex, 0);
      assert.equal(res.update.interval, 4);
      assert.equal(res.update.easeFactor, 2.5);
    });
  });

  describe('Fase REVIEW e RELEARNING', () => {
    it('Again em REVIEW causa lapse: vai para RELEARNING (10 min), ease - 0.20, interval = 1, lapses + 1', () => {
      const card = makeCard({
        state: 'review',
        interval: 10,
        easeFactor: 2.5,
        repetitions: 3,
        lapses: 0,
        lastReviewed: '2026-12-01T12:00:00.000Z',
      });
      const res = scheduleReview(card, 'again', { now: NOW });
      assert.equal(res.label, '10 min');
      assert.equal(res.update.state, 'relearning');
      assert.equal(res.update.stepIndex, 0);
      assert.equal(res.update.interval, 1);
      assert.equal(res.update.easeFactor, 2.3);
      assert.equal(res.update.lapses, 1);
      assert.equal(res.update.repetitions, 0);

      // Ao concluir relearning com Good, volta para REVIEW com interval = 1 dia
      const regrad = scheduleReview(
        makeCard({ ...card, ...res.update }),
        'good',
        { now: NOW }
      );
      assert.equal(regrad.label, '1 dia');
      assert.equal(regrad.update.state, 'review');
      assert.equal(regrad.update.interval, 1);
      assert.equal(regrad.update.easeFactor, 2.3);
    });

    it('Respeita piso mínimo de easeFactor = 1.30 e monotonicidade Hard < Good < Easy', () => {
      const lowEaseCard = makeCard({
        state: 'review',
        interval: 1,
        easeFactor: 1.35,
        repetitions: 2,
        lastReviewed: '2026-12-07T12:00:00.000Z',
      });

      const hard = previewReview(lowEaseCard, 'hard', NOW);
      const good = previewReview(lowEaseCard, 'good', NOW);
      const easy = previewReview(lowEaseCard, 'easy', NOW);

      assert.equal(hard.update.easeFactor, 1.3);
      assert.equal(good.update.easeFactor, 1.35);
      assert.equal(easy.update.easeFactor, 1.5);

      assert.equal(hard.update.interval, 1);
      assert.ok(good.update.interval >= hard.update.interval + 1);
      assert.ok(easy.update.interval >= good.update.interval + 1);
    });

    it('Aplica fórmulas de multiplicação Hard (1.20), Good (ease) e Easy (ease * 1.30)', () => {
      const card = makeCard({
        state: 'review',
        interval: 10,
        easeFactor: 2.5,
        repetitions: 3,
        lastReviewed: '2026-11-28T12:00:00.000Z',
      });

      const hard = previewReview(card, 'hard', NOW);
      const good = previewReview(card, 'good', NOW);
      const easy = previewReview(card, 'easy', NOW);

      assert.equal(hard.update.interval, 12);
      assert.equal(hard.update.easeFactor, 2.35);

      assert.equal(good.update.interval, 25);
      assert.equal(good.update.easeFactor, 2.5);

      assert.equal(easy.update.interval, 33);
      assert.equal(easy.update.easeFactor, 2.65);
    });
  });

  describe('Fuzz Factor e compatibilidade', () => {
    it('não altera intervalos < 2 e varia intervalos >= 2 dentro dos limites do Anki', () => {
      assert.equal(applyFuzz(1, { random: () => 0 }), 1);
      assert.equal(applyFuzz(1, { random: () => 0.99 }), 1);

      assert.equal(applyFuzz(2, { random: () => 0 }), 2);
      assert.equal(applyFuzz(2, { random: () => 0.99 }), 3);

      // Intervalo 10 (faixa 7..29 -> ±max(2, round(10*0.15)) = ±2 -> [8, 12])
      assert.equal(applyFuzz(10, { random: () => 0 }), 8);
      assert.equal(applyFuzz(10, { random: () => 0.99 }), 12);
    });

    it('mantém monotonicidade mesmo com random extremo ao salvar REVIEW', () => {
      const card = makeCard({
        state: 'review',
        interval: 2,
        easeFactor: 2.5,
        repetitions: 2,
        lastReviewed: '2026-12-06T12:00:00.000Z',
      });
      const goodMin = scheduleReview(card, 'good', { now: NOW, applyFuzz: true, random: () => 0 });
      assert.ok(goodMin.update.interval >= 3); // hardRaw(2) + 1 = 3
    });

    it('resolveCardState infere estado corretamente de cartões legados sem state', () => {
      const legacyNew = resolveCardState({
        interval: 0,
        easeFactor: 2.5,
        repetitions: 0,
        lapses: 0,
        nextReview: NOW.toISOString(),
        lastReviewed: undefined,
      });
      assert.deepEqual(legacyNew, { state: 'new', stepIndex: 0 });

      const legacyReview = resolveCardState({
        interval: 6,
        easeFactor: 2.5,
        repetitions: 2,
        lapses: 0,
        nextReview: '2026-12-14T12:00:00.000Z',
        lastReviewed: NOW.toISOString(),
      });
      assert.deepEqual(legacyReview, { state: 'review', stepIndex: 0 });
    });

    it('formata intervalos em dias, meses e anos', () => {
      assert.equal(formatReviewInterval(1), '1 dia');
      assert.equal(formatReviewInterval(4), '4 dias');
      assert.equal(formatReviewInterval(60), '2 meses');
      assert.equal(formatReviewInterval(365), '1 ano');
    });
  });
});
