import { generateFlashcardsFromContent } from './aiService';
import { supabase } from './supabaseClient';
import { normalizeStudyText, type ExamCode } from './studyTrail';
import { contentService, flashcardService } from '../storage';
import type { AIConfig, AIGeneratedFlashcards, Content } from '../types';

type Topic = { id: string; title: string; url: string; task: string };

async function getOfficialText(url: string) {
  const { data: { session } } = await supabase.auth.getSession();
  const response = await fetch('/api/ai/source', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(session ? { Authorization: 'Bearer ' + session.access_token } : {}),
    },
    body: JSON.stringify({ url }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error('Fonte oficial indisponível.');
  const source = await response.json() as { html: string; url: string };
  if (new URL(source.url).origin !== 'https://learn.microsoft.com') throw new Error('Fonte incompatível.');
  // A template keeps upstream markup inert. Only text reaches the provider and the UI.
  const template = document.createElement('template');
  template.innerHTML = source.html;
  const main = template.content.querySelector('main');
  if (!main) throw new Error('Página sem artigo.');
  const candidates = [...main.querySelectorAll('article, .content'), main];
  for (const article of candidates) {
    const text = Array.from(article.querySelectorAll('h1, h2, h3, p, li'))
      .filter(element => !element.closest('nav, footer, aside, [hidden]'))
      .map(element => element.textContent?.replace(/\s+/g, ' ').trim())
      .filter(Boolean).join('\n').slice(0, 5200);
    if (text.length >= 200) return { text, url: source.url };
  }
  throw new Error('Página oficial com texto insuficiente.');
}

export async function prepareOfficialStudy(topic: Topic, exam: ExamCode, config: AIConfig) {
  const { text, url } = await getOfficialText(topic.url);
  const now = new Date().toISOString();
  const content: Content = {
    id: 'draft-' + topic.id, title: topic.title, type: 'link',
    source: { type: 'link', url },
    tags: [exam, 'trilha-' + topic.id], flashcardsCount: 0, reviewedCount: 0, mastery: 0,
    createdAt: now, updatedAt: now,
    chunks: [{ id: 'source-' + topic.id, contentId: 'draft-' + topic.id, text, order: 0 }],
  };
  const generated = await generateFlashcardsFromContent(content, exam, [{
    id: topic.id, title: topic.title, description: topic.task, weight: 0, subSkills: [],
  }], config);
  const existing = await flashcardService.getAll();
  return {
    content,
    reading: generated.studyGuide[0],
    cards: uniqueQuestions(generated.flashcards, existing.map(card => card.front)).slice(0, 3),
  };
}

function uniqueQuestions(cards: AIGeneratedFlashcards['flashcards'], existing: string[]) {
  const seen = new Set(existing.map(normalizeStudyText));
  return cards.filter(card => {
    const key = normalizeStudyText(card.front);
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function saveOfficialStudy(draft: Awaited<ReturnType<typeof prepareOfficialStudy>>) {
  const [materials, existing] = await Promise.all([contentService.getAll(), flashcardService.getAll()]);
  const cards = uniqueQuestions(draft.cards, existing.map(card => card.front));
  if (!cards.length) return 0;
  const match = materials.find(material => material.source.url === draft.content.source.url);
  const { title, type, source, tags } = draft.content;
  const contentId = match?.id ?? await contentService.create({
    title, type, source, tags, flashcardsCount: cards.length, mastery: 0, reviewedCount: 0,
    studyGuide: draft.reading ? [draft.reading] : undefined,
  });
  const now = new Date().toISOString();
  try {
    await flashcardService.createMany(cards.map(card => ({
      ...card, contentId, state: 'new' as const, stepIndex: 0, easeFactor: 2.5, interval: 0, repetitions: 0, lapses: 0, nextReview: now,
    })));
  } catch (error) {
    if (!match) await contentService.delete(contentId).catch(() => undefined);
    throw error;
  }
  if (match) {
    await contentService.update(contentId, {
      flashcardsCount: existing.filter(card => card.contentId === contentId).length + cards.length,
      studyGuide: match.studyGuide?.length || !draft.reading ? undefined : [draft.reading],
    }).catch(error => console.warn('Falha ao atualizar os metadados do material.', error));
  }
  return cards.length;
}
