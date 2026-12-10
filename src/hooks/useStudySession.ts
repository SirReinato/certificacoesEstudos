import { useCallback, useEffect, useRef, useState } from 'react';
import { contentService, flashcardService, sessionService, settingsService } from '../storage';
import { scheduleReview, type CardRating } from '../utils/sm2';
import type { Flashcard, StudyTrackId } from '../types';

type StartResult =
  | { status: 'started' }
  | { status: 'scheduled'; nextReview: string }
  | { status: 'empty' };

export function useStudySession() {
  const [session, setSession] = useState<{
    id: string | null;
    practice: boolean;
    cards: Flashcard[];
    waiting: Flashcard[];
    contentId?: string;
    studyTrack?: StudyTrackId;
    currentIndex: number;
    correctCount: number;
    againCount: number;
    hardCount: number;
    goodCount: number;
    easyCount: number;
    startTime: number | null;
  }>({
    id: null,
    practice: false,
    cards: [],
    waiting: [],
    currentIndex: 0,
    correctCount: 0,
    againCount: 0,
    hardCount: 0,
    goodCount: 0,
    easyCount: 0,
    startTime: null,
  });

  const [isAnswerVisible, setIsAnswerVisible] = useState(false);
  const [isGrading, setIsGrading] = useState(false);
  const grading = useRef(false);
  const [historyPending, setHistoryPending] = useState(false);

  const startSession = useCallback(async (
    limit = 40,
    contentId?: string,
    practice = false,
    newCardsLimit?: number,
    studyTrack?: StudyTrackId
  ): Promise<StartResult> => {
    const now = new Date().toISOString();
    const configuredNewLimit = newCardsLimit ?? (await settingsService.get().catch(() => undefined))?.dailyGoal?.newCardsLimit ?? 20;
    const effectiveNewLimit = Math.max(0, Math.min(limit, configuredNewLimit));
    const [dueCards, newCards] = await Promise.all([
      flashcardService.getDue(limit, contentId, now, studyTrack),
      effectiveNewLimit > 0 ? flashcardService.getNewCards(contentId, effectiveNewLimit, studyTrack) : Promise.resolve([]),
    ]);
    const byId = new Map<string, Flashcard>();
    const isIntraDay = (card: Flashcard) => card.state === 'learning' || card.state === 'relearning';
    const orderedDue = [...dueCards].sort((a, b) => {
      const timeDiff = Date.parse(a.nextReview) - Date.parse(b.nextReview);
      return timeDiff !== 0 ? timeDiff : Number(isIntraDay(b)) - Number(isIntraDay(a));
    });
    for (const card of [...orderedDue, ...newCards]) {
      if (!byId.has(card.id)) byId.set(card.id, card);
    }
    let cards = Array.from(byId.values()).slice(0, limit);
    let isPractice = false;

    if (cards.length === 0) {
      const upcoming = await flashcardService.getUpcoming(contentId, now, practice ? limit : 1, studyTrack);
      if (upcoming.length > 0) {
        if (!practice || !contentId) return { status: 'scheduled', nextReview: upcoming[0].nextReview };
        cards = upcoming;
        isPractice = true;
      }
    }
    if (cards.length === 0) return { status: 'empty' };

    setSession({
      id: null,
      contentId,
      studyTrack: studyTrack ?? cards[0]?.studyTrack ?? 'AI-200',
      waiting: [],
      practice: isPractice,
      cards,
      currentIndex: 0,
      correctCount: 0,
      againCount: 0,
      hardCount: 0,
      goodCount: 0,
      easyCount: 0,
      startTime: Date.now(),
    });
    setIsAnswerVisible(false);
    setHistoryPending(false);

    return { status: 'started' };
  }, []);

  const handleAnswer = async (rating: CardRating): Promise<boolean> => {
    const currentCard = session.cards[session.currentIndex];
    if (!currentCard || grading.current) return false;
    grading.current = true;
    setIsGrading(true);

    try {
      let reviewedCard = currentCard;
      if (!session.practice) {
        const { update } = scheduleReview(currentCard, rating);
        await flashcardService.update(currentCard.id, update);
        reviewedCard = { ...currentCard, ...update };
        void contentService.refreshProgress(currentCard.contentId, update.lastReviewed).catch(() => undefined);
      }

      const correctCount = session.correctCount + (rating !== 'again' ? 1 : 0);
      const againCount = session.againCount + (rating === 'again' ? 1 : 0);
      const hardCount = session.hardCount + (rating === 'hard' ? 1 : 0);
      const goodCount = session.goodCount + (rating === 'good' ? 1 : 0);
      const easyCount = session.easyCount + (rating === 'easy' ? 1 : 0);
      let sessionId = session.id;
      if (!session.practice) {
        const startedAt = new Date(session.startTime ?? Date.now()).toISOString();
        const timeSpent = Math.max(0, Math.floor((Date.now() - Date.parse(startedAt)) / 1000));
        const cardsReviewed = session.currentIndex + 1;
        try {
          if (!sessionId) {
            sessionId = await sessionService.create({
              date: startedAt.split('T')[0], startedAt, startTime: startedAt,
              studyTrack: session.studyTrack ?? currentCard.studyTrack ?? 'AI-200',
              contentId: session.contentId, contentIds: session.contentId ? [session.contentId] : [],
              cardsReviewed, cardsCorrect: correctCount, cardsAgain: againCount,
              cardsHard: hardCount, cardsGood: goodCount, cardsEasy: easyCount,
              timeSpent,
              accuracy: correctCount / cardsReviewed,
            });
          } else await sessionService.update(sessionId, {
            cardsReviewed,
            cardsCorrect: correctCount,
            cardsAgain: againCount,
            cardsHard: hardCount,
            cardsGood: goodCount,
            cardsEasy: easyCount,
            accuracy: correctCount / cardsReviewed,
            timeSpent,
          });
          setHistoryPending(false);
        } catch {
          // The card is already saved. Write the cumulative history again when ending the session.
          setHistoryPending(true);
        }
      }

      setSession(previous => {
        const nextIndex = previous.currentIndex + 1;
        const shouldWait =
          !previous.practice &&
          (reviewedCard.state === 'learning' || reviewedCard.state === 'relearning');
        const nextWaiting = shouldWait
          ? [...previous.waiting, reviewedCard].sort((a, b) => Date.parse(a.nextReview) - Date.parse(b.nextReview))
          : previous.waiting;

        if (nextIndex >= previous.cards.length && nextWaiting.length > 0) {
          return {
            ...previous,
            id: sessionId,
            cards: [...previous.cards, ...nextWaiting],
            waiting: [],
            currentIndex: nextIndex,
            correctCount,
            againCount,
            hardCount,
            goodCount,
            easyCount,
          };
        }

        return {
          ...previous,
          id: sessionId,
          waiting: nextWaiting,
          currentIndex: nextIndex,
          correctCount,
          againCount,
          hardCount,
          goodCount,
          easyCount,
        };
      });
      setIsAnswerVisible(false);
      return true;
    } finally {
      grading.current = false;
      setIsGrading(false);
    }
  };

  const endSession = useCallback(async () => {
    if (session.practice || !session.currentIndex) return;
    const endedAt = new Date();
    const timeSpent = Math.max(0, Math.floor((endedAt.getTime() - (session.startTime ?? endedAt.getTime())) / 1000));
    const summary = {
      endTime: endedAt.toISOString(),
      timeSpent,
      cardsReviewed: session.currentIndex,
      cardsCorrect: session.correctCount,
      cardsAgain: session.againCount,
      cardsHard: session.hardCount,
      cardsGood: session.goodCount,
      cardsEasy: session.easyCount,
      accuracy: session.correctCount / session.currentIndex,
    };
    if (session.id) {
      await sessionService.update(session.id, summary);
    } else {
      const startedAt = new Date(session.startTime ?? endedAt.getTime()).toISOString();
      await sessionService.create({
        ...summary, date: startedAt.split('T')[0], startedAt, startTime: startedAt,
        studyTrack: session.studyTrack ?? 'AI-200',
        contentId: session.contentId, contentIds: session.contentId ? [session.contentId] : [],
      });
    }
    setHistoryPending(false);
  }, [session]);

  const nextReturn = session.waiting[0]?.nextReview;
  useEffect(() => {
    if (!nextReturn || isGrading) return;
    const timer = window.setTimeout(() => {
      const now = Date.now();
      setSession(previous => {
        const ready = previous.waiting.filter(card => Date.parse(card.nextReview) <= now);
        if (ready.length === 0) return previous;
        const insertion = Math.min(previous.currentIndex + 1, previous.cards.length);
        return {
          ...previous,
          cards: [...previous.cards.slice(0, insertion), ...ready, ...previous.cards.slice(insertion)],
          waiting: previous.waiting.filter(card => Date.parse(card.nextReview) > now),
        };
      });
    }, Math.max(0, Date.parse(nextReturn) - Date.now()));
    return () => window.clearTimeout(timer);
  }, [nextReturn, isGrading]);

  return {
    nextReturn,
    session,
    isAnswerVisible,
    isGrading,
    historyPending,
    setIsAnswerVisible,
    startSession,
    handleAnswer,
    endSession,
    currentCard: session.cards[session.currentIndex],
    progress: session.cards.length > 0 
      ? (session.currentIndex / session.cards.length) * 100 
      : 0,
    isFinished: session.cards.length > 0 && session.currentIndex >= session.cards.length && session.waiting.length === 0,
  };
}
