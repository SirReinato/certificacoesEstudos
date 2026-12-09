/**
 * Motor de Repetição Espaçada Anki SM-2
 * Implementa as constantes padrão, máquina de estados (NEW, LEARNING, REVIEW, RELEARNING),
 * passos intra-dia, pisos de monotonicidade e Fuzz Factor.
 */

import type { CardState, Flashcard } from '../types';

export type CardRating = 'again' | 'hard' | 'good' | 'easy';

export const ANKI_DEFAULTS = {
  learningSteps: [1, 10] as readonly number[],
  relearningSteps: [10] as readonly number[],
  graduatingInterval: 1,
  easyInterval: 4,
  startingEase: 2.5,
  minEase: 1.3,
  hardIntervalMultiplier: 1.2,
  easyBonus: 1.3,
  intervalModifier: 1.0,
  newIntervalOnLapse: 0.0,
  minInterval: 1,
  hardEaseDelta: -0.15,
  easyEaseDelta: 0.15,
  lapseEaseDelta: -0.2,
} as const;

const MINUTE_MS = 60_000;
const DAY_MS = 86_400_000;
const INTRA_DAY_STEPS = [1, 6, 10];

export interface FuzzOptions {
  min?: number;
  random?: () => number;
}

export interface ScheduleOptions {
  now?: Date;
  applyFuzz?: boolean;
  random?: () => number;
}

export type CardSchedulingInput = Pick<
  Flashcard,
  'interval' | 'easeFactor' | 'repetitions' | 'lapses' | 'nextReview' | 'lastReviewed'
> & {
  state?: CardState;
  stepIndex?: number;
  reviewStage?: 'learning' | 'relearning' | null;
};

export interface ScheduleUpdate {
  state: CardState;
  stepIndex: number;
  interval: number;
  easeFactor: number;
  repetitions: number;
  lapses: number;
  nextReview: string;
  lastReviewed: string;
  reviewStage: 'learning' | 'relearning' | null;
}

export interface ScheduleResult {
  update: ScheduleUpdate;
  label: string;
}

function reviewDelayMinutes(card: Pick<Flashcard, 'lastReviewed' | 'nextReview'>): number {
  return card.lastReviewed
    ? (Date.parse(card.nextReview) - Date.parse(card.lastReviewed)) / MINUTE_MS
    : 0;
}

/** Compatibilidade com cartões legados sem coluna `state` explícita. */
export function getReviewStage(card: Pick<Flashcard, 'lastReviewed' | 'nextReview' | 'interval'>) {
  if (!INTRA_DAY_STEPS.includes(reviewDelayMinutes(card))) return null;
  return card.interval === 0 ? 'learning' : 'relearning';
}

/** Resolve o estado e degrau atual do cartão, com fallback determinístico para dados legados. */
export function resolveCardState(card: CardSchedulingInput): { state: CardState; stepIndex: number } {
  if (card.state === 'new' || card.state === 'learning' || card.state === 'review' || card.state === 'relearning') {
    const rawStep = typeof card.stepIndex === 'number' && Number.isFinite(card.stepIndex) ? card.stepIndex : 0;
    return { state: card.state, stepIndex: Math.max(0, Math.floor(rawStep)) };
  }

  const isNew = !card.lastReviewed && !card.repetitions && !card.lapses;
  if (isNew) return { state: 'new', stepIndex: 0 };

  const legacyStage = card.reviewStage ?? getReviewStage(card);
  if (legacyStage === 'learning') {
    const delay = reviewDelayMinutes(card);
    return { state: 'learning', stepIndex: delay >= 10 ? 1 : 0 };
  }
  if (legacyStage === 'relearning') {
    return { state: 'relearning', stepIndex: 0 };
  }
  if (card.interval === 0 && card.repetitions === 0) {
    return { state: 'learning', stepIndex: 0 };
  }
  return { state: 'review', stepIndex: 0 };
}

/** Formata intervalos em dias (ou meses/anos para intervalos longos). */
export function formatReviewInterval(interval: number): string {
  if (interval <= 1) return '1 dia';
  if (interval < 30) return `${interval} dias`;
  if (interval < 365) {
    const months = Math.round(interval / 30);
    return months === 1 ? '1 mês' : `${months} meses`;
  }
  const years = Number((interval / 365).toFixed(1));
  return years === 1 ? '1 ano' : `${years} anos`;
}

/**
 * Aplica o Fuzz Factor do Anki para evitar que blocos de cartões caiam sempre nas mesmas datas.
 * Intervalos < 2 dias não recebem variação.
 */
export function applyFuzz(interval: number, options: FuzzOptions = {}): number {
  const min = options.min ?? ANKI_DEFAULTS.minInterval;
  const random = options.random ?? Math.random;
  const base = Math.max(min, Math.round(interval));

  if (base < 2) return base;

  let low: number;
  let high: number;

  if (base === 2) {
    low = Math.max(min, 2);
    high = Math.max(low, 3);
  } else {
    const ratio = base < 7 ? 0.25 : base < 30 ? 0.15 : 0.05;
    const minDelta = base < 7 ? 1 : base < 30 ? 2 : 4;
    const delta = Math.max(minDelta, Math.round(base * ratio));
    low = Math.max(min, base - delta);
    high = Math.max(low, base + delta);
  }

  const roll = Math.min(0.9999999999999999, Math.max(0, random()));
  return low + Math.floor(roll * (high - low + 1));
}

function roundEase(ease: number): number {
  return Math.max(ANKI_DEFAULTS.minEase, Number(ease.toFixed(4)));
}

function addMinutes(now: Date, minutes: number): string {
  return new Date(now.getTime() + minutes * MINUTE_MS).toISOString();
}

function addDays(now: Date, days: number): string {
  return new Date(now.getTime() + days * DAY_MS).toISOString();
}

function scheduleLearningPhase(
  card: CardSchedulingInput,
  rating: CardRating,
  phase: 'learning' | 'relearning',
  stepIndex: number,
  now: Date
): ScheduleResult {
  const steps = phase === 'learning' ? ANKI_DEFAULTS.learningSteps : ANKI_DEFAULTS.relearningSteps;
  const easeFactor = roundEase(card.easeFactor || ANKI_DEFAULTS.startingEase);
  const nowIso = now.toISOString();
  const baseInterval = Math.max(ANKI_DEFAULTS.minInterval, Math.round(card.interval || ANKI_DEFAULTS.minInterval));

  if (rating === 'again') {
    const minutes = steps[0];
    return {
      update: {
        state: phase,
        stepIndex: 0,
        interval: phase === 'learning' ? 0 : baseInterval,
        easeFactor,
        repetitions: 0,
        lapses: card.lapses,
        nextReview: addMinutes(now, minutes),
        lastReviewed: nowIso,
        reviewStage: phase,
      },
      label: `${minutes} min`,
    };
  }

  if (rating === 'hard') {
    const clampedIndex = Math.min(stepIndex, steps.length - 1);
    const minutes =
      steps.length === 1
        ? Math.round(steps[0] * 1.5)
        : clampedIndex === 0
          ? Math.round((steps[0] + steps[1]) / 2)
          : steps[clampedIndex];

    return {
      update: {
        state: phase,
        stepIndex: clampedIndex,
        interval: phase === 'learning' ? 0 : baseInterval,
        easeFactor,
        repetitions: card.repetitions,
        lapses: card.lapses,
        nextReview: addMinutes(now, minutes),
        lastReviewed: nowIso,
        reviewStage: phase,
      },
      label: `${minutes} min`,
    };
  }

  if (rating === 'good') {
    const nextStep = stepIndex + 1;
    if (nextStep < steps.length) {
      const minutes = steps[nextStep];
      return {
        update: {
          state: phase,
          stepIndex: nextStep,
          interval: phase === 'learning' ? 0 : baseInterval,
          easeFactor,
          repetitions: card.repetitions,
          lapses: card.lapses,
          nextReview: addMinutes(now, minutes),
          lastReviewed: nowIso,
          reviewStage: phase,
        },
        label: `${minutes} min`,
      };
    }

    const graduatedInterval = phase === 'learning' ? ANKI_DEFAULTS.graduatingInterval : baseInterval;
    return {
      update: {
        state: 'review',
        stepIndex: 0,
        interval: graduatedInterval,
        easeFactor,
        repetitions: Math.max(1, card.repetitions + 1),
        lapses: card.lapses,
        nextReview: addDays(now, graduatedInterval),
        lastReviewed: nowIso,
        reviewStage: null,
      },
      label: formatReviewInterval(graduatedInterval),
    };
  }

  // Easy: pula passos restantes e gradua direto para REVIEW
  const easyInterval = phase === 'learning' ? ANKI_DEFAULTS.easyInterval : baseInterval + 1;
  return {
    update: {
      state: 'review',
      stepIndex: 0,
      interval: easyInterval,
      easeFactor,
      repetitions: Math.max(1, card.repetitions + 1),
      lapses: card.lapses,
      nextReview: addDays(now, easyInterval),
      lastReviewed: nowIso,
      reviewStage: null,
    },
    label: formatReviewInterval(easyInterval),
  };
}

function scheduleReviewPhase(
  card: CardSchedulingInput,
  rating: CardRating,
  now: Date,
  shouldFuzz: boolean,
  random?: () => number
): ScheduleResult {
  const ease = roundEase(card.easeFactor || ANKI_DEFAULTS.startingEase);
  const currentInterval = Math.max(ANKI_DEFAULTS.minInterval, Math.round(card.interval || ANKI_DEFAULTS.minInterval));
  const nowIso = now.toISOString();

  if (rating === 'again') {
    const minutes = ANKI_DEFAULTS.relearningSteps[0];
    const postRelearnInterval = Math.max(
      ANKI_DEFAULTS.minInterval,
      Math.round(currentInterval * ANKI_DEFAULTS.newIntervalOnLapse)
    );
    return {
      update: {
        state: 'relearning',
        stepIndex: 0,
        interval: postRelearnInterval,
        easeFactor: roundEase(ease + ANKI_DEFAULTS.lapseEaseDelta),
        repetitions: 0,
        lapses: card.lapses + 1,
        nextReview: addMinutes(now, minutes),
        lastReviewed: nowIso,
        reviewStage: 'relearning',
      },
      label: `${minutes} min`,
    };
  }

  const hardRaw = Math.max(
    ANKI_DEFAULTS.minInterval,
    Math.round(currentInterval * ANKI_DEFAULTS.hardIntervalMultiplier * ANKI_DEFAULTS.intervalModifier)
  );
  const goodRaw = Math.max(
    hardRaw + 1,
    Math.round(currentInterval * ease * ANKI_DEFAULTS.intervalModifier)
  );
  const easyRaw = Math.max(
    goodRaw + 1,
    Math.round(currentInterval * ease * ANKI_DEFAULTS.easyBonus * ANKI_DEFAULTS.intervalModifier)
  );

  let interval: number;
  let nextEase = ease;

  if (rating === 'hard') {
    interval = shouldFuzz ? applyFuzz(hardRaw, { min: ANKI_DEFAULTS.minInterval, random }) : hardRaw;
    nextEase = roundEase(ease + ANKI_DEFAULTS.hardEaseDelta);
  } else if (rating === 'good') {
    interval = shouldFuzz ? applyFuzz(goodRaw, { min: hardRaw + 1, random }) : goodRaw;
  } else {
    interval = shouldFuzz ? applyFuzz(easyRaw, { min: goodRaw + 1, random }) : easyRaw;
    nextEase = roundEase(ease + ANKI_DEFAULTS.easyEaseDelta);
  }

  return {
    update: {
      state: 'review',
      stepIndex: 0,
      interval,
      easeFactor: nextEase,
      repetitions: card.repetitions + 1,
      lapses: card.lapses,
      nextReview: addDays(now, interval),
      lastReviewed: nowIso,
      reviewStage: null,
    },
    label: formatReviewInterval(interval),
  };
}

/**
 * Calcula o agendamento Anki SM-2 para a avaliação informada.
 * Aceita `Date` diretamente (compatibilidade) ou `ScheduleOptions`.
 */
export function scheduleReview(
  card: CardSchedulingInput,
  rating: CardRating,
  optionsOrNow: Date | ScheduleOptions = {}
): ScheduleResult {
  const options: ScheduleOptions =
    optionsOrNow instanceof Date ? { now: optionsOrNow } : optionsOrNow;
  const now = options.now ?? new Date();
  const shouldFuzz = options.applyFuzz ?? true;

  const { state, stepIndex } = resolveCardState(card);

  if (state === 'new' || state === 'learning') {
    return scheduleLearningPhase(card, rating, 'learning', stepIndex, now);
  }
  if (state === 'relearning') {
    return scheduleLearningPhase(card, rating, 'relearning', stepIndex, now);
  }
  return scheduleReviewPhase(card, rating, now, shouldFuzz, options.random);
}

/**
 * Pré-visualização determinística (sem Fuzz Factor) para exibir os rótulos dos botões de avaliação.
 */
export function previewReview(card: CardSchedulingInput, rating: CardRating, now = new Date()): ScheduleResult {
  return scheduleReview(card, rating, { now, applyFuzz: false });
}
