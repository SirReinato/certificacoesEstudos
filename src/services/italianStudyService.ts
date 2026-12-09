import { generateDailyItalianMaterial, generateFlashcardsFromContent } from './aiService';
import type { ItalianModule } from './italianTrack';
import { contentService, flashcardService } from '../storage';
import type { AIConfig, AIGeneratedFlashcards, CefrLevel, Content } from '../types';

export type DailyItalianFormat =
  | 'Diálogo Cotidiano'
  | 'Micro-história'
  | 'Cultura Italiana'
  | 'Viagem & Gastronomia'
  | 'Tema Livre';

function extractTermFromCard(card: {
  front: string;
  languageMeta?: { clozeAnswer?: string; audioText?: string };
}): string {
  const cloze = card.languageMeta?.clozeAnswer?.trim();
  if (cloze) return cloze;
  const audio = card.languageMeta?.audioText?.trim();
  if (audio) return audio.slice(0, 48);
  return card.front.replace(/^Complete:\s*/i, '').slice(0, 48).trim();
}

export async function getWeakItalianTerms(limit = 5): Promise<string[]> {
  const cards = await flashcardService.getAll('ITALIANO');
  const weak = cards
    .filter((card) => card.lapses > 0 || card.state === 'relearning')
    .sort((a, b) => b.lapses - a.lapses || Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

  const seen = new Set<string>();
  const terms: string[] = [];
  for (const card of weak) {
    const term = extractTermFromCard(card);
    const key = term.toLowerCase();
    if (term && !seen.has(key)) {
      seen.add(key);
      terms.push(term);
      if (terms.length >= limit) break;
    }
  }
  return terms;
}

async function persistItalianStudy(options: {
  title: string;
  level: CefrLevel;
  tags: string[];
  rawText: string;
  generated: AIGeneratedFlashcards;
}): Promise<{ contentId: string; flashcardsCount: number }> {
  const now = new Date().toISOString();
  const cards = options.generated.flashcards.filter((fc) => fc.front.trim() && fc.back.trim());

  if (options.generated.studyGuide.length === 0 || cards.length === 0) {
    throw new Error('A IA não retornou leitura e cartões válidos em Italiano. Tente novamente.');
  }

  const contentId = await contentService.create({
    studyTrack: 'ITALIANO',
    cefrLevel: options.level,
    title: options.title,
    type: 'text',
    source: {
      type: 'text',
      originalText: options.rawText,
    },
    tags: options.tags,
    flashcardsCount: cards.length,
    reviewedCount: 0,
    mastery: 0,
    extractedText: options.rawText,
    studyGuide: options.generated.studyGuide,
  });

  try {
    await flashcardService.createMany(
      cards.map((fc) => ({
        contentId,
        studyTrack: 'ITALIANO',
        front: fc.front,
        back: fc.back,
        format: fc.format || 'flip',
        options: fc.options,
        languageMeta: fc.languageMeta,
        explanation: fc.explanation,
        tags: Array.from(new Set([...options.tags, ...fc.tags])),
        difficulty: fc.difficulty,
        importance: fc.importance,
        kind: 'question' as const,
        state: 'new' as const,
        stepIndex: 0,
        easeFactor: 2.5,
        interval: 0,
        repetitions: 0,
        nextReview: now,
        lapses: 0,
      }))
    );
  } catch (error) {
    await contentService.delete(contentId).catch(() => undefined);
    throw error;
  }

  return { contentId, flashcardsCount: cards.length };
}

export async function generateItalianModuleLesson(
  module: ItalianModule,
  config: AIConfig,
  onProgress?: (percent: number, stage?: string) => void
): Promise<{ contentId: string; flashcardsCount: number }> {
  const now = new Date().toISOString();
  const modTag = `italiano-mod-${module.id}`;
  const syntheticSource = `Módulo ${module.order} (${module.level}): ${module.title}
Objetivo comunicativo: ${module.objective}
Foco gramatical: ${module.grammarFocus}
Diretriz pedagógica: ${module.promptHint}`;

  const draftContent: Content = {
    id: `draft-${module.id}`,
    studyTrack: 'ITALIANO',
    cefrLevel: module.level,
    title: `${module.level} · ${module.title}`,
    type: 'text',
    source: { type: 'text', originalText: syntheticSource },
    tags: ['ITALIANO', module.level, modTag],
    flashcardsCount: 0,
    reviewedCount: 0,
    mastery: 0,
    createdAt: now,
    updatedAt: now,
    chunks: [
      {
        id: `chunk-${module.id}`,
        contentId: `draft-${module.id}`,
        text: syntheticSource,
        order: 0,
      },
    ],
  };

  const generated = await generateFlashcardsFromContent(
    draftContent,
    'ITALIANO',
    [
      {
        id: module.id,
        title: module.title,
        description: `${module.objective} (${module.grammarFocus})`,
        weight: 100,
        subSkills: [],
      },
    ],
    config,
    onProgress,
    { cefrLevel: module.level }
  );

  return persistItalianStudy({
    title: `${module.level} · ${module.title}`,
    level: module.level,
    tags: ['ITALIANO', module.level, modTag],
    rawText: syntheticSource,
    generated,
  });
}

export async function generateDailyItalianStory(
  options: {
    level: CefrLevel;
    format: DailyItalianFormat;
    customTopic?: string;
  },
  config: AIConfig
): Promise<{ contentId: string; flashcardsCount: number; recycledTerms: string[] }> {
  const recycledTerms = await getWeakItalianTerms(5);
  const generated = await generateDailyItalianMaterial(
    {
      level: options.level,
      format: options.format,
      customTopic: options.customTopic,
      recycledTerms,
    },
    config
  );

  const dateLabel = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
  const topicSuffix = options.customTopic?.trim()
    ? options.customTopic.trim()
    : options.format;
  const title = `Leitura Diária (${options.level} · ${dateLabel}) — ${topicSuffix}`;
  const rawText = generated.studyGuide
    .flatMap((s) => (s.italianParagraphs ?? []).map((p) => `${p.italian}\n${p.portuguese}`))
    .join('\n\n') || title;

  const saved = await persistItalianStudy({
    title,
    level: options.level,
    tags: ['ITALIANO', 'leitura-diaria', options.level],
    rawText,
    generated,
  });

  return {
    ...saved,
    recycledTerms,
  };
}
