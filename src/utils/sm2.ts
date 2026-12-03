/**
 * SM-2 Algorithm Implementation
 * Based on the SuperMemo-2 spaced repetition system.
 */

import type { Flashcard } from '../types';

export type CardRating = 'again' | 'hard' | 'good' | 'easy';

export interface SM2Result {
  interval: number;
  easeFactor: number;
  repetitions: number;
  nextReview: string;
}

/**
 * Calculates the next review date and ease factor based on the user's rating.
 * 
 * @param rating - User's self-assessment of the card ('again', 'hard', 'good', 'easy')
 * @param currentInterval - Current interval in days
 * @param currentEaseFactor - Current ease factor (default 2.5)
 * @param currentRepetitions - Number of successful consecutive reviews
 * @returns SM2Result containing updated values
 */
export function calculateSM2(
  rating: CardRating,
  currentInterval: number,
  currentEaseFactor: number,
  currentRepetitions: number,
  now = new Date()
): SM2Result {
  let interval: number;
  let easeFactor = currentEaseFactor;
  let repetitions = currentRepetitions;

  // Map our ratings to SM-2 quality scores (0-5)
  // again: 0 (forgot)
  // hard: 3 (correct but difficult)
  // good: 4 (correct)
  // easy: 5 (perfect)
  const qualityMap: Record<CardRating, number> = {
    again: 0,
    hard: 3,
    good: 4,
    easy: 5,
  };

  const q = qualityMap[rating];

  if (q < 3) {
    // Incorrect response or very hard
    repetitions = 0;
    interval = 1;
  } else {
    // Correct response
    repetitions++;
    
    if (repetitions === 1) {
      interval = 1;
    } else if (repetitions === 2) {
      interval = 6;
    } else {
      interval = Math.round(currentInterval * currentEaseFactor);
    }

    // Update Ease Factor: EF' = EF + (0.1 - (5-q)*(0.08 + (5-q)*0.02))
    easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
    if (easeFactor < 1.3) easeFactor = 1.3; // Minimum EF
  }

  // Calculate next review date
  const nextReviewDate = new Date(now);
  nextReviewDate.setDate(nextReviewDate.getDate() + interval);
  
  return {
    interval,
    easeFactor,
    repetitions,
    nextReview: nextReviewDate.toISOString(),
  };
}

/** Exibe o intervalo usado pelo agendamento. */
export function formatReviewInterval(interval: number): string {
  return interval === 1 ? '1 dia' : `${interval} dias`;
}

export function scheduleReview(card: Flashcard, rating: CardRating, now = new Date()) {
  const isNew = !card.lastReviewed && !card.repetitions && !card.lapses;
  const stage = card.reviewStage ?? (isNew ? 'learning' : null);
  const previousDelay = card.lastReviewed
    ? Date.parse(card.nextReview) - Date.parse(card.lastReviewed)
    : 0;
  const minutes = rating === 'again'
    ? (stage === 'learning' ? 1 : 10)
    : stage === 'learning' && (rating === 'hard' || (rating === 'good' && previousDelay < 600_000))
      ? (rating === 'hard' ? 6 : 10)
      : 0;
  const reviewStage = minutes ? stage ?? 'relearning' : null;
  const sm2 = calculateSM2(rating, card.interval, card.easeFactor, card.repetitions, now);
  const schedule = minutes ? {
    interval: card.interval,
    easeFactor: card.easeFactor,
    repetitions: reviewStage === 'relearning' ? 0 : card.repetitions,
    nextReview: new Date(now.getTime() + minutes * 60_000).toISOString(),
  } : rating === 'easy' && stage === 'learning' ? {
    ...sm2,
    interval: 4,
    nextReview: new Date(now.getTime() + 4 * 86_400_000).toISOString(),
  } : sm2;

  return {
    update: {
      ...schedule,
      reviewStage,
      lastReviewed: now.toISOString(),
      lapses: card.lapses + (rating === 'again' ? 1 : 0),
    },
    label: minutes ? `${minutes} min` : formatReviewInterval(schedule.interval),
  };
}
