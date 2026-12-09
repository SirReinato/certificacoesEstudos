import { getReviewStage } from '../utils/sm2';
/**
 * Storage Layer — Supabase BaaS (PostgreSQL + RLS + Storage)
 * Persistência unificada com controle de acesso por usuário via auth.uid()
 */

import { supabase } from '../services/supabaseClient';
import type {
  CardState,
  CefrLevel,
  Content,
  Flashcard,
  FlashcardFormat,
  FlashcardLanguageMeta,
  StudySession,
  StudyTrackId,
  UserSettings,
  Exam,
} from '../types';

export function normalizeStudyTrack(value: unknown): StudyTrackId {
  if (value === 'AI-103' || value === 'ITALIANO' || value === 'AI-200') return value;
  return 'AI-200';
}

function toCefrLevel(value: unknown): CefrLevel | undefined {
  if (value === 'A0' || value === 'A1' || value === 'A2' || value === 'B1' || value === 'B2') {
    return value;
  }
  return undefined;
}

function toFlashcardFormat(value: unknown): FlashcardFormat {
  if (value === 'multiple-choice' || value === 'cloze' || value === 'flip') return value;
  return 'flip';
}

// ============================================
// CONVERSÃO DE ENTIDADES (camelCase <-> snake_case)
// ============================================

function toContent(row: Record<string, unknown>): Content {
  return {
    id: String(row.id),
    studyTrack: normalizeStudyTrack(row.study_track),
    cefrLevel: toCefrLevel(row.cefr_level),
    title: String(row.title),
    type: (row.type as Content['type']) || 'text',
    source: (row.source as Content['source']) || { type: 'text' },
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    flashcardsCount: Number(row.flashcards_count ?? 0),
    reviewedCount: Number(row.reviewed_count ?? 0),
    mastery: Number(row.mastery ?? 0),
    lastStudied: row.last_studied ? String(row.last_studied) : undefined,
    extractedText: row.extracted_text ? String(row.extracted_text) : undefined,
    chunks: Array.isArray(row.chunks) ? (row.chunks as Content['chunks']) : undefined,
    studyGuide: Array.isArray(row.study_guide) ? (row.study_guide as Content['studyGuide']) : undefined,
    storagePath: row.storage_path ? String(row.storage_path) : undefined,
    createdAt: row.created_at ? String(row.created_at) : new Date().toISOString(),
    updatedAt: row.updated_at ? String(row.updated_at) : new Date().toISOString(),
  };
}

function fromContent(content: Partial<Content>, userId: string): Record<string, unknown> {
  const row: Record<string, unknown> = { user_id: userId };
  if (content.studyTrack !== undefined) row.study_track = content.studyTrack;
  if (content.cefrLevel !== undefined) row.cefr_level = content.cefrLevel;
  if (content.title !== undefined) row.title = content.title;
  if (content.type !== undefined) row.type = content.type;
  if (content.source !== undefined) row.source = content.source;
  if (content.tags !== undefined) row.tags = content.tags;
  if (content.flashcardsCount !== undefined) row.flashcards_count = content.flashcardsCount;
  if (content.reviewedCount !== undefined) row.reviewed_count = content.reviewedCount;
  if (content.mastery !== undefined) row.mastery = content.mastery;
  if (content.lastStudied !== undefined) row.last_studied = content.lastStudied;
  if (content.extractedText !== undefined) row.extracted_text = content.extractedText;
  if (content.chunks !== undefined) row.chunks = content.chunks;
  if (content.studyGuide !== undefined) row.study_guide = content.studyGuide;
  if (content.storagePath !== undefined) row.storage_path = content.storagePath;
  return row;
}

function isCardState(value: unknown): value is CardState {
  return value === 'new' || value === 'learning' || value === 'review' || value === 'relearning';
}

function inferCardState(
  card: Pick<Flashcard, 'lastReviewed' | 'nextReview' | 'interval' | 'repetitions' | 'lapses'>,
  reviewStage: Flashcard['reviewStage']
): CardState {
  if (!card.lastReviewed && !card.repetitions && !card.lapses) return 'new';
  if (reviewStage) return reviewStage;
  return card.interval === 0 && card.repetitions === 0 ? 'learning' : 'review';
}

function toFlashcard(row: Record<string, unknown>): Flashcard {
  const base = {
    id: String(row.id),
    contentId: String(row.content_id),
    studyTrack: normalizeStudyTrack(row.study_track),
    front: String(row.front),
    back: String(row.back),
    format: toFlashcardFormat(row.format),
    languageMeta:
      row.language_meta && typeof row.language_meta === 'object'
        ? (row.language_meta as FlashcardLanguageMeta)
        : undefined,
    options: Array.isArray(row.options) ? (row.options as Flashcard['options']) : undefined,
    explanation: row.explanation ? String(row.explanation) : undefined,
    tags: Array.isArray(row.tags) ? (row.tags as string[]) : [],
    difficulty: (row.difficulty as Flashcard['difficulty']) || 'medium',
    importance: Number(row.importance ?? 5),
    kind: 'question' as const,
    easeFactor: Number(row.ease_factor ?? 2.5),
    interval: Number(row.interval ?? 0),
    repetitions: Number(row.repetitions ?? 0),
    nextReview: row.next_review ? String(row.next_review) : new Date().toISOString(),
    lastReviewed: row.last_reviewed ? String(row.last_reviewed) : undefined,
    lapses: Number(row.lapses ?? 0),
    createdAt: row.created_at ? String(row.created_at) : new Date().toISOString(),
    updatedAt: row.updated_at ? String(row.updated_at) : new Date().toISOString(),
  };
  const reviewStage = getReviewStage(base);
  const state = isCardState(row.state) ? row.state : inferCardState(base, reviewStage);
  const stepIndex = Number(row.step_index ?? 0);
  return { ...base, state, stepIndex: Number.isFinite(stepIndex) && stepIndex >= 0 ? stepIndex : 0, reviewStage };
}

function fromFlashcard(fc: Partial<Flashcard>, userId: string): Record<string, unknown> {
  const row: Record<string, unknown> = { user_id: userId };
  if (fc.contentId !== undefined) row.content_id = fc.contentId;
  if (fc.studyTrack !== undefined) row.study_track = fc.studyTrack;
  if (fc.front !== undefined) row.front = fc.front;
  if (fc.back !== undefined) row.back = fc.back;
  if (fc.format !== undefined) row.format = fc.format;
  if (fc.languageMeta !== undefined) row.language_meta = fc.languageMeta;
  if (fc.options !== undefined) row.options = fc.options;
  if (fc.explanation !== undefined) row.explanation = fc.explanation;
  if (fc.tags !== undefined) row.tags = fc.tags;
  if (fc.difficulty !== undefined) row.difficulty = fc.difficulty;
  if (fc.importance !== undefined) row.importance = fc.importance;
  if (fc.state !== undefined) row.state = fc.state;
  if (fc.stepIndex !== undefined) row.step_index = fc.stepIndex;
  if (fc.easeFactor !== undefined) row.ease_factor = fc.easeFactor;
  if (fc.interval !== undefined) row.interval = fc.interval;
  if (fc.repetitions !== undefined) row.repetitions = fc.repetitions;
  if (fc.nextReview !== undefined) row.next_review = fc.nextReview;
  if (fc.lastReviewed !== undefined) row.last_reviewed = fc.lastReviewed;
  if (fc.lapses !== undefined) row.lapses = fc.lapses;
  return row;
}

function toSession(row: Record<string, unknown>): StudySession {
  const startTime = String(row.started_at || row.start_time || new Date().toISOString());
  const endTime = row.end_time || row.completed_at;
  const timeSpent = Number(row.time_spent_seconds || 0) || Number(row.duration_minutes ?? 0) * 60;
  const contentId = row.content_id ? String(row.content_id) : undefined;
  const contentIds = Array.isArray(row.content_ids) ? (row.content_ids as string[]) : [];
  return {
    id: String(row.id),
    studyTrack: normalizeStudyTrack(row.study_track),
    date: startTime.split('T')[0],
    startedAt: startTime,
    startTime,
    endTime: endTime ? String(endTime) : undefined,
    completedAt: endTime ? String(endTime) : undefined,
    timeSpent,
    durationMinutes: Math.floor(timeSpent / 60),
    cardsReviewed: Number(row.cards_reviewed ?? 0),
    cardsCorrect: Number(row.cards_correct ?? 0),
    cardsAgain: Number(row.cards_again ?? 0),
    cardsHard: Number(row.cards_hard ?? 0),
    cardsGood: Number(row.cards_good ?? 0),
    cardsEasy: Number(row.cards_easy ?? 0),
    accuracy: Number(row.accuracy ?? 0),
    contentId,
    contentIds: contentIds.length ? contentIds : contentId ? [contentId] : [],
  };
}

async function requireUserId(): Promise<string> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('Usuário não autenticado.');
  return user.id;
}

// ============================================
// INICIALIZAÇÃO
// ============================================

export async function initDB(): Promise<void> {
  const { data } = await supabase.auth.getSession();
  if (!data.session) {
    console.info('[Supabase] Sessão não ativa. Usuário redirecionado para login.');
  }
}

export async function initDefaultSettings(): Promise<void> {}
export async function initDefaultExams(): Promise<void> {}

// ============================================
// CONTENT SERVICE
// ============================================

export const contentService = {
  async getAll(studyTrack?: StudyTrackId): Promise<Content[]> {
    let query = supabase
      .from('contents')
      .select('*')
      .order('created_at', { ascending: false });

    if (studyTrack) query = query.eq('study_track', studyTrack);

    const { data, error } = await query;

    if (error) throw new Error(`Falha ao buscar conteúdos: ${error.message}`);
    return (data || []).map(toContent);
  },

  async getTitles(ids: string[]): Promise<Record<string, string>> {
    if (ids.length === 0) return {};
    const { data, error } = await supabase.from('contents').select('id,title').in('id', ids);
    if (error) throw new Error(`Falha ao buscar títulos dos conteúdos: ${error.message}`);
    return Object.fromEntries((data ?? []).map(row => [row.id, row.title]));
  },

  async getById(id: string): Promise<Content | undefined> {
    const { data, error } = await supabase
      .from('contents')
      .select('*')
      .eq('id', id)
      .maybeSingle();

    if (error || !data) return undefined;
    return toContent(data);
  },

  async create(content: Omit<Content, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
    const userId = await requireUserId();
    const row = fromContent(content, userId);

    const { data, error } = await supabase
      .from('contents')
      .insert(row)
      .select('id')
      .single();

    if (error) throw new Error(`Falha ao criar conteúdo: ${error.message}`);
    return data.id;
  },

  async uploadSourceFile(id: string, file: File): Promise<void> {
    const userId = await requireUserId();
    const filePath = `${userId}/${id}/${file.name}`;

    const { error: uploadError } = await supabase.storage
      .from('study-assets')
      .upload(filePath, file, { upsert: true });

    if (uploadError) {
      throw new Error(`Falha no upload do arquivo para Supabase Storage: ${uploadError.message}`);
    }

    await this.update(id, { storagePath: filePath });
  },

  async update(id: string, changes: Partial<Content>): Promise<void> {
    const userId = await requireUserId();
    const row = fromContent(changes, userId);
    row.updated_at = new Date().toISOString();

    const { error } = await supabase
      .from('contents')
      .update(row)
      .eq('id', id);

    if (error) throw new Error(`Falha ao atualizar conteúdo: ${error.message}`);
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase
      .from('contents')
      .delete()
      .eq('id', id);

    if (error) throw new Error(`Falha ao excluir conteúdo: ${error.message}`);
  },

  async search(query: string): Promise<Content[]> {
    const { data, error } = await supabase
      .from('contents')
      .select('*')
      .ilike('title', `%${query}%`)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Falha na busca de conteúdos: ${error.message}`);
    return (data || []).map(toContent);
  },

  async getByType(type: Content['type']): Promise<Content[]> {
    const { data, error } = await supabase
      .from('contents')
      .select('*')
      .eq('type', type)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Falha ao filtrar conteúdos: ${error.message}`);
    return (data || []).map(toContent);
  },

  async getStats(studyTrack?: StudyTrackId): Promise<{ total: number; byType: Record<string, number>; totalFlashcards: number }> {
    const all = await this.getAll(studyTrack);
    const byType: Record<string, number> = {};
    let totalFlashcards = 0;

    for (const c of all) {
      byType[c.type] = (byType[c.type] || 0) + 1;
      totalFlashcards += c.flashcardsCount || 0;
    }

    return {
      total: all.length,
      byType,
      totalFlashcards,
    };
  },

  async moveTrack(contentId: string, targetTrack: StudyTrackId): Promise<void> {
    await requireUserId();
    const now = new Date().toISOString();

    const { error: contentError } = await supabase
      .from('contents')
      .update({ study_track: targetTrack, updated_at: now })
      .eq('id', contentId);

    if (contentError) {
      throw new Error(`Falha ao mover conteúdo para ${targetTrack}: ${contentError.message}`);
    }

    const { error: cardsError } = await supabase
      .from('flashcards')
      .update({ study_track: targetTrack, updated_at: now })
      .eq('content_id', contentId);

    if (cardsError) {
      throw new Error(`Falha ao mover flashcards para ${targetTrack}: ${cardsError.message}`);
    }
  },

  async refreshProgress(contentId: string, studiedAt = new Date().toISOString()): Promise<void> {
    const cards = await flashcardService.getByContentId(contentId);
    const flashcardsCount = cards.length;
    const reviewedCount = cards.filter((card) => card.state !== 'new').length;
    const masteryScore = cards.reduce((acc, card) => {
      if (card.state === 'new') return acc;
      if (card.state === 'review') return acc + (card.interval >= 4 ? 1 : 0.7);
      return acc + 0.3;
    }, 0);
    const mastery = flashcardsCount > 0 ? Math.round((masteryScore / flashcardsCount) * 100) : 0;

    await this.update(contentId, {
      flashcardsCount,
      reviewedCount,
      mastery,
      lastStudied: studiedAt,
    });
  },
};

// ============================================
// FLASHCARD SERVICE
// ============================================

export const flashcardService = {
  async getAll(studyTrack?: StudyTrackId): Promise<Flashcard[]> {
    let query = supabase
      .from('flashcards')
      .select('*')
      .order('created_at', { ascending: false });

    if (studyTrack) query = query.eq('study_track', studyTrack);

    const { data, error } = await query;

    if (error) throw new Error(`Falha ao buscar flashcards: ${error.message}`);
    return (data || []).map(toFlashcard);
  },

  async getByContentId(contentId: string): Promise<Flashcard[]> {
    const { data, error } = await supabase
      .from('flashcards')
      .select('*')
      .eq('content_id', contentId)
      .order('created_at', { ascending: false });

    if (error) throw new Error(`Falha ao buscar flashcards: ${error.message}`);
    return (data || []).map(toFlashcard);
  },

  async getDue(limit?: number, contentId?: string, now = new Date().toISOString(), studyTrack?: StudyTrackId): Promise<Flashcard[]> {
    let query = supabase
      .from('flashcards')
      .select('*')
      .neq('state', 'new')
      .lte('next_review', now)
      .order('next_review', { ascending: true })
      .order('id', { ascending: true });

    if (contentId) query = query.eq('content_id', contentId);
    if (studyTrack) query = query.eq('study_track', studyTrack);

    if (limit) query = query.limit(limit);

    const { data, error } = await query;
    if (error) throw new Error(`Falha ao buscar flashcards para revisão: ${error.message}`);
    return (data || []).map(toFlashcard);
  },

  async getNewCards(contentId?: string, limit?: number, studyTrack?: StudyTrackId): Promise<Flashcard[]> {
    let query = supabase
      .from('flashcards')
      .select('*')
      .eq('state', 'new')
      .order('importance', { ascending: false })
      .order('created_at', { ascending: true })
      .order('id', { ascending: true });

    if (contentId) query = query.eq('content_id', contentId);
    if (studyTrack) query = query.eq('study_track', studyTrack);
    if (limit) query = query.limit(limit);

    const { data, error } = await query;
    if (error) throw new Error(`Falha ao buscar novos flashcards: ${error.message}`);
    return (data || []).map(toFlashcard);
  },

  async hasReviewed(contentId: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('flashcards')
      .select('id')
      .eq('content_id', contentId)
      .neq('state', 'new')
      .limit(1);

    if (error) throw new Error(`Falha ao buscar o progresso do tema: ${error.message}`);
    return Boolean(data?.length);
  },

  async getUpcoming(contentId: string | undefined, now: string, limit: number, studyTrack?: StudyTrackId): Promise<Flashcard[]> {
    let query = supabase
      .from('flashcards')
      .select('*')
      .neq('state', 'new')
      .gt('next_review', now)
      .order('next_review', { ascending: true })
      .order('id', { ascending: true })
      .limit(limit);

    if (contentId) query = query.eq('content_id', contentId);
    if (studyTrack) query = query.eq('study_track', studyTrack);
    const { data, error } = await query;
    if (error) throw new Error(`Falha ao buscar próximas revisões: ${error.message}`);
    return (data || []).map(toFlashcard);
  },

  async createMany(flashcards: Omit<Flashcard, 'id' | 'createdAt' | 'updatedAt'>[]): Promise<string[]> {
    if (flashcards.length === 0) return [];
    const userId = await requireUserId();
    const rows = flashcards.map((fc) => fromFlashcard(fc, userId));

    const { data, error } = await supabase
      .from('flashcards')
      .insert(rows)
      .select('id');

    if (error) throw new Error(`Falha ao criar flashcards: ${error.message}`);
    return (data || []).map((r) => r.id);
  },

  async update(id: string, changes: Partial<Flashcard>): Promise<void> {
    const userId = await requireUserId();
    const row = fromFlashcard(changes, userId);
    row.updated_at = new Date().toISOString();

    const { error } = await supabase
      .from('flashcards')
      .update(row)
      .eq('id', id);

    if (error) throw new Error(`Falha ao atualizar flashcard: ${error.message}`);
  },

  async bulkUpdate(updates: { id: string; changes: Partial<Flashcard> }[]): Promise<void> {
    for (const update of updates) {
      await this.update(update.id, update.changes);
    }
  },

  async getStats(contentId?: string, studyTrack?: StudyTrackId): Promise<{ total: number; due: number; newCards: number; learning: number; review: number }> {
    const all = contentId ? await this.getByContentId(contentId) : await this.getAll(studyTrack);
    const now = new Date();

    let due = 0;
    let newCards = 0;
    let learning = 0;
    let review = 0;

    for (const card of all) {
      if (card.state === 'new') {
        newCards++;
      } else if (card.state === 'learning' || card.state === 'relearning' || card.interval < 21) {
        learning++;
      } else {
        review++;
      }

      if (card.state !== 'new' && new Date(card.nextReview) <= now) {
        due++;
      }
    }

    return { total: all.length, due, newCards, learning, review };
  },
};

// ============================================
// SESSION SERVICE
// ============================================

function toLocalDateKey(input: Date | string): string {
  const d = input instanceof Date ? input : new Date(input);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export const sessionService = {
  async create(session: Omit<StudySession, 'id'>): Promise<string> {
    const userId = await requireUserId();
    const row = {
      user_id: userId,
      study_track: session.studyTrack ?? 'AI-200',
      start_time: session.startTime ?? session.startedAt,
      started_at: session.startTime ?? session.startedAt,
      content_id: session.contentId,
      end_time: session.endTime ?? session.completedAt,
      completed_at: session.endTime ?? session.completedAt,
      time_spent_seconds: session.timeSpent,
      duration_minutes: session.durationMinutes ?? Math.floor(session.timeSpent / 60),
      cards_reviewed: session.cardsReviewed,
      cards_correct: session.cardsCorrect,
      cards_again: session.cardsAgain,
      cards_hard: session.cardsHard,
      cards_good: session.cardsGood,
      cards_easy: session.cardsEasy,
      accuracy: session.accuracy,
      content_ids: session.contentIds,
    };

    const { data, error } = await supabase
      .from('study_sessions')
      .insert(row)
      .select('id')
      .single();

    if (error) throw new Error(`Falha ao salvar sessão de estudo: ${error.message}`);
    return data.id;
  },

  async update(id: string, changes: Partial<StudySession>): Promise<void> {
    const row: Record<string, unknown> = {};
    const endTime = changes.endTime ?? changes.completedAt;
    if (endTime !== undefined) {
      row.end_time = endTime;
      row.completed_at = endTime;
    }
    if (changes.timeSpent !== undefined) row.time_spent_seconds = changes.timeSpent;
    if (changes.durationMinutes !== undefined) row.duration_minutes = changes.durationMinutes;
    else if (changes.timeSpent !== undefined) row.duration_minutes = Math.floor(changes.timeSpent / 60);
    if (changes.cardsReviewed !== undefined) row.cards_reviewed = changes.cardsReviewed;
    if (changes.cardsCorrect !== undefined) row.cards_correct = changes.cardsCorrect;
    if (changes.cardsAgain !== undefined) row.cards_again = changes.cardsAgain;
    if (changes.cardsHard !== undefined) row.cards_hard = changes.cardsHard;
    if (changes.cardsGood !== undefined) row.cards_good = changes.cardsGood;
    if (changes.cardsEasy !== undefined) row.cards_easy = changes.cardsEasy;
    if (changes.accuracy !== undefined) row.accuracy = changes.accuracy;
    if (changes.contentIds !== undefined) row.content_ids = changes.contentIds;
    if (changes.studyTrack !== undefined) row.study_track = changes.studyTrack;

    const { error } = await supabase
      .from('study_sessions')
      .update(row)
      .eq('id', id);

    if (error) throw new Error(`Falha ao atualizar sessão: ${error.message}`);
  },

  async getByDate(date: string): Promise<StudySession[]> {
    const { data, error } = await supabase
      .from('study_sessions')
      .select('*')
      .gte('started_at', `${date}T00:00:00.000Z`)
      .lte('started_at', `${date}T23:59:59.999Z`)
      .order('started_at', { ascending: false });

    if (error) throw new Error(`Falha ao buscar sessões da data: ${error.message}`);
    return (data || []).map(toSession);
  },

  async getRecent(limit: number, studyTrack?: StudyTrackId): Promise<StudySession[]> {
    let query = supabase
      .from('study_sessions')
      .select('*')
      .order('started_at', { ascending: false })
      .limit(limit);

    if (studyTrack) query = query.eq('study_track', studyTrack);

    const { data, error } = await query;

    if (error) throw new Error(`Falha ao buscar sessões recentes: ${error.message}`);
    return (data || []).map(toSession);
  },

  async getStreak(studyTrack?: StudyTrackId): Promise<number> {
    let query = supabase
      .from('study_sessions')
      .select('started_at')
      .order('started_at', { ascending: false });

    if (studyTrack) query = query.eq('study_track', studyTrack);

    const { data } = await query;

    if (!data || data.length === 0) return 0;

    const uniqueDays = new Set(
      data.map((s) => toLocalDateKey(s.started_at))
    );

    const sortedDays = Array.from(uniqueDays).sort().reverse();
    const today = toLocalDateKey(new Date());
    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = toLocalDateKey(yesterdayDate);

    if (!sortedDays.includes(today) && !sortedDays.includes(yesterday)) {
      return 0;
    }

    let streak = 0;
    const checkDate = sortedDays.includes(today) ? new Date() : yesterdayDate;

    while (true) {
      const dateStr = toLocalDateKey(checkDate);
      if (sortedDays.includes(dateStr)) {
        streak++;
        checkDate.setDate(checkDate.getDate() - 1);
      } else {
        break;
      }
    }

    return streak;
  },

  async getTotalStats(studyTrack?: StudyTrackId): Promise<{ totalSessions: number; totalCards: number; totalTime: number; avgAccuracy: number }> {
    let query = supabase.from('study_sessions').select('*');
    if (studyTrack) query = query.eq('study_track', studyTrack);
    const { data } = await query;
    if (!data || data.length === 0) {
      return { totalSessions: 0, totalCards: 0, totalTime: 0, avgAccuracy: 0 };
    }

    let totalCards = 0;
    let totalTime = 0;
    let sumAccuracy = 0;

    for (const s of data) {
      totalCards += Number(s.cards_reviewed || 0);
      totalTime += Number(s.time_spent_seconds || 0) || Number(s.duration_minutes || 0) * 60;
      sumAccuracy += Number(s.accuracy || 0);
    }

    return {
      totalSessions: data.length,
      totalCards,
      totalTime,
      avgAccuracy: sumAccuracy / data.length,
    };
  },
};

// ============================================
// SETTINGS SERVICE
// ============================================

export const settingsService = {
  async get(): Promise<UserSettings | undefined> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return undefined;

    const { data, error } = await supabase
      .from('settings')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (error || !data) return undefined;
    return {
      theme: data.theme || 'system',
      dailyGoal:
        typeof data.daily_goal === 'object' && data.daily_goal !== null
          ? data.daily_goal
          : { studyTimeMinutes: Number(data.daily_goal || 60), newCardsLimit: 20 },
      targetExam: data.target_exam || 'AI-200',
      activeTrack: normalizeStudyTrack(data.target_exam),
      sessionBehavior: data.session_behavior || { autoPlayAudio: false, showAnswerTimer: true },
      notifications: data.notifications || { enabled: true, reminderTime: '19:00' },
      data: data.data_retention || { retention: '1year' },
      ai: data.ai || {
        provider: 'gemini',
        model: 'gemini-3.1-flash-lite',
        temperature: 0.3,
        maxTokens: 4096,
      },
    };
  },

  async update(changes: Partial<UserSettings>): Promise<void> {
    const userId = await requireUserId();
    const existing = await this.get();

    const merged = {
      theme: changes.theme ?? existing?.theme ?? 'system',
      daily_goal: changes.dailyGoal ?? existing?.dailyGoal ?? { studyTimeMinutes: 60, newCardsLimit: 20 },
      target_exam: changes.activeTrack ?? changes.targetExam ?? existing?.targetExam ?? 'AI-200',
      session_behavior: changes.sessionBehavior ?? existing?.sessionBehavior ?? { autoPlayAudio: false, showAnswerTimer: true },
      notifications: changes.notifications ?? existing?.notifications ?? { enabled: true, reminderTime: '19:00' },
      data_retention: changes.data ?? existing?.data ?? { retention: '1year' },
      ai: changes.ai ? { ...(existing?.ai || {}), ...changes.ai } : (existing?.ai || {}),
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase
      .from('settings')
      .upsert({ user_id: userId, ...merged });

    if (error) throw new Error(`Falha ao salvar configurações: ${error.message}`);
  },

  async reset(): Promise<void> {
    const userId = await requireUserId();
    await supabase.from('settings').delete().eq('user_id', userId);
  },
};

// ============================================
// EXAM SERVICE (Certificações Azure AI-200 / AI-103)
// ============================================

const DEFAULT_EXAMS: Exam[] = [
  {
    code: 'AI-200',
    title: 'Microsoft Certified: Azure AI App and Agent Developer (AI-200)',
    description: 'Projetar, implantar, proteger e observar aplicações de IA em nuvem com contêineres, bancos vetoriais, mensageria e telemetria no Azure.',
    passingScore: 700,
    sourceUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-200',
    skills: [
      {
        id: 'ai200-containers',
        title: 'Empacotar e executar cargas de trabalho em contêineres no Azure',
        description: 'Gerenciar imagens no Azure Container Registry e hospedar serviços no Container Apps, AKS e App Service.',
        weight: 35,
        subSkills: ['Azure Container Registry', 'Azure Container Apps', 'Azure Kubernetes Service', 'Azure App Service'],
      },
      {
        id: 'ai200-data',
        title: 'Persistência vetorial, NoSQL e mensageria assíncrona',
        description: 'Implementar busca semântica com pgvector no PostgreSQL, particionamento no Cosmos DB e filas/tópicos no Service Bus.',
        weight: 35,
        subSkills: ['PostgreSQL com pgvector', 'Azure Cosmos DB para NoSQL', 'Azure Service Bus'],
      },
      {
        id: 'ai200-sec-obs',
        title: 'Segurança, identidades e observabilidade de aplicações de IA',
        description: 'Proteger segredos no Key Vault com identidade gerenciada e rastrear chamadas com OpenTelemetry no Application Insights.',
        weight: 30,
        subSkills: ['Azure Key Vault', 'Identidade Gerenciada e RBAC', 'OpenTelemetry e Application Insights'],
      },
    ],
    lastChecked: new Date().toISOString(),
  },
  {
    code: 'AI-103',
    title: 'Microsoft Certified: Designing and Implementing a Microsoft Azure AI Solution (AI-103)',
    description: 'Projetar e implementar soluções de IA generativa, agentes e serviços cognitivos no Microsoft Foundry.',
    passingScore: 700,
    sourceUrl: 'https://learn.microsoft.com/en-us/credentials/certifications/resources/study-guides/ai-103',
    skills: [
      {
        id: 'ai103-foundry-agents',
        title: 'Projetos, modelos e agentes no Microsoft Foundry',
        description: 'Provisionar projetos, selecionar modelos e orquestrar agentes com ferramentas no Microsoft Foundry.',
        weight: 45,
        subSkills: ['Projetos e modelos no Microsoft Foundry', 'Agentes no Microsoft Foundry', 'IA Responsável e Avaliação'],
      },
      {
        id: 'ai103-vision-language',
        title: 'Implementar visão computacional e análise de texto',
        description: 'Aplicar Azure AI Vision para análise de imagens e Azure AI Language para entidades e sentimento.',
        weight: 30,
        subSkills: ['Visão computacional', 'Análise de texto (Language Service)'],
      },
      {
        id: 'ai103-extraction',
        title: 'Extrair informações estruturadas de documentos',
        description: 'Configurar extração de campos e validação de qualidade com Azure AI Content Understanding e Document Intelligence.',
        weight: 25,
        subSkills: ['Content Understanding', 'Document Intelligence'],
      },
    ],
    lastChecked: new Date().toISOString(),
  },
];

export const examService = {
  async get(code: 'AI-200' | 'AI-103'): Promise<Exam | undefined> {
    return DEFAULT_EXAMS.find((e) => e.code === code);
  },
  async getAll(): Promise<Exam[]> {
    return DEFAULT_EXAMS;
  },
  async updateLastChecked(code: 'AI-200' | 'AI-103'): Promise<void> {
    const exam = DEFAULT_EXAMS.find((e) => e.code === code);
    if (exam) exam.lastChecked = new Date().toISOString();
  },
};

export async function exportAllData(): Promise<string> {
  const [contents, flashcards, sessions, settings] = await Promise.all([
    contentService.getAll(),
    flashcardService.getAll(),
    sessionService.getRecent(1000),
    settingsService.get(),
  ]);

  return JSON.stringify({ contents, flashcards, sessions, settings, exportedAt: new Date().toISOString() }, null, 2);
}

export async function importAllData(json: string): Promise<void> {
  const data = JSON.parse(json);
  if (Array.isArray(data.contents)) {
    for (const c of data.contents) {
      await contentService.create(c);
    }
  }
}

// Compatibilidade
export const db = {
  studySessions: {
    async update(id: string, changes: Partial<StudySession>) {
      await sessionService.update(id, changes);
    },
  },
  flashcards: {},
  contents: {},
  settings: {},
  exams: {},
};
