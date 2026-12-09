/**
 * Tipos centrais da aplicação — SafeZone Studies (Supabase + NotebookLM + NVIDIA NIM + 30/70)
 */

// ============================================
// TRILHAS DE ESTUDO & IDIOMAS
// ============================================
export type StudyTrackId = 'AI-200' | 'AI-103' | 'ITALIANO';
export type CefrLevel = 'A0' | 'A1' | 'A2' | 'B1' | 'B2';

export interface ItalianParagraph {
  italian: string;
  portuguese: string;
  phoneticHint?: string;
}

export interface VocabularyItem {
  italian: string;
  portuguese: string;
  phonetic?: string;
  example?: string;
}

// ============================================
// AUTENTICAÇÃO E PERFIL
// ============================================
export interface Profile {
  id: string;
  email: string;
  fullName?: string;
  createdAt: string;
}

// ============================================
// CONTEÚDO
// ============================================
export type ContentType = 'pdf' | 'link' | 'text' | 'markdown';

export interface ContentSource {
  type: ContentType;
  url?: string;           // para links
  fileName?: string;      // para PDFs ou Markdown
  fileSize?: number;      // em bytes
  pdfStored?: boolean;    // PDF original armazenado
  originalText?: string;  // para texto manual ou Markdown
}

export interface StudyGuideSection {
  id?: string;
  title: string;
  content: string;
  executiveSummary?: string;
  azureScenario?: string;
  decisionCriteria?: string;
  gotchas?: string[];
  comparisonTable?: {
    title?: string;
    headers: string[];
    rows: string[][];
  };
  // Extensões opcionais para Italiano (retrocompatíveis com Azure)
  italianParagraphs?: ItalianParagraph[];
  vocabulary?: VocabularyItem[];
  grammarNotes?: string[];
  cognateTraps?: string[];
}

export interface Content {
  id: string;
  userId?: string;
  studyTrack?: StudyTrackId;
  cefrLevel?: CefrLevel;
  title: string;
  type: ContentType;
  source: ContentSource;
  tags: string[];
  flashcardsCount: number;
  reviewedCount: number;
  mastery: number;        // 0-100
  lastStudied?: string;   // ISO date
  storagePath?: string;   // Caminho do asset no Supabase Storage
  createdAt: string;      // ISO date
  updatedAt: string;      // ISO date
  // Metadados extraídos
  extractedText?: string; // texto completo extraído
  chunks?: TextChunk[];   // chunks para IA
  studyGuide?: StudyGuideSection[];
}

export interface TextChunk {
  id: string;
  contentId: string;
  text: string;
  order: number;
  tokens?: number;
  breadcrumb?: string;    // Ex: "AI-200 > Visão Computacional > Custom Vision"
}

// ============================================
// FLASHCARDS E QUESTÕES (SM-2)
// ============================================
export type CardRating = 'again' | 'hard' | 'good' | 'easy';
export type SM2Grade = CardRating;
export type CardState = 'new' | 'learning' | 'review' | 'relearning';
export type FlashcardFormat = 'flip' | 'multiple-choice' | 'cloze';

export interface FlashcardLanguageMeta {
  audioText?: string;
  phoneticHint?: string;
  literalTranslation?: string;
  grammarNote?: string;
  clozeAnswer?: string;
  cefrLevel?: CefrLevel;
}

export interface MultipleChoiceOption {
  id: 'A' | 'B' | 'C' | 'D' | string;
  text: string;
  rationale?: string;
  explanation?: string;
  isCorrect: boolean;
}

export interface Flashcard {
  id: string;
  contentId: string;
  userId?: string;
  studyTrack?: StudyTrackId;
  chunkId?: string;
  front: string;
  back: string;
  format?: FlashcardFormat;
  languageMeta?: FlashcardLanguageMeta;
  tags: string[];
  kind?: 'question';
  difficulty?: 'easy' | 'medium' | 'hard';
  importance?: number;
  // Múltipla escolha
  options?: MultipleChoiceOption[];
  explanation?: string;   // Justificativa detalhada dos distratores
  // SM-2 / Anki fields
  state: CardState;       // new, learning, review, relearning
  stepIndex: number;      // índice do degrau atual em learning/relearning
  easeFactor: number;     // default 2.5
  interval: number;       // dias
  repetitions: number;    // quantas vezes revisado
  reviewStage?: 'learning' | 'relearning' | null;
  nextReview: string;     // ISO date
  lastReviewed?: string;  // ISO date
  lapses: number;         // quantas vezes errou
  createdAt: string;
  updatedAt: string;
}

// ============================================
// SESSÃO DE ESTUDO
// ============================================
export interface StudySession {
  id: string;
  userId?: string;
  studyTrack?: StudyTrackId;
  contentId?: string;
  contentIds?: string[];
  date: string;           // ISO date (day only)
  cardsReviewed: number;
  cardsCorrect: number;
  cardsAgain: number;
  cardsHard?: number;
  cardsGood?: number;
  cardsEasy?: number;
  timeSpent: number;      // segundos (compatibilidade)
  timeSpentSeconds?: number;
  durationMinutes?: number;
  accuracy?: number;
  startedAt: string;
  startTime?: string;
  completedAt?: string;
  endTime?: string;
}

export interface DailyGoal {
  studyTimeMinutes: number;    // meta de tempo (45-90)
  newCardsLimit: number;       // limite de cards novos/dia
}

// ============================================
// CONFIGURAÇÕES DO USUÁRIO
// ============================================
export type AIProvider = 'gemini' | 'openai' | 'anthropic' | 'azure-openai' | 'local' | 'nvidia';

export interface AIConfig {
  provider: AIProvider;
  apiKey?: string;
  providerKeys?: Partial<Record<AIProvider, string>>;
  model: string;
  endpoint?: string;
  temperature?: number;
  maxTokens?: number;
}

export interface UserSettings {
  id?: string;
  targetExam?: StudyTrackId | string;
  activeTrack?: StudyTrackId;
  theme: 'light' | 'dark' | 'system';
  dailyGoal: DailyGoal;
  sessionBehavior: {
    autoPlayAudio: boolean;
    showAnswerTimer: boolean;
  };
  notifications: {
    enabled: boolean;
    reminderTime: string; // HH:MM
  };
  ai: {
    focusOnExam?: boolean;
    checkUpdates?: boolean;
    contentQuestionRatio?: { content: number; questions: number }; // 30/70
    provider?: AIProvider;
    model?: string;
    endpoint?: string;
    apiKey?: string;
    providerKeys?: Partial<Record<AIProvider, string>>;
  };
  data: {
    retention: '6months' | '1year' | '2years' | 'forever';
  };
}

// ============================================
// IA / PROMPTS
// ============================================
export interface AIPromptContext {
  exam: StudyTrackId;
  cefrLevel?: CefrLevel;
  skills: string[];       // lista de skills do Microsoft Learn ou módulo CEFR
  content: string;        // texto do conteúdo
  chunkIndex: number;
  totalChunks: number;
}

export interface AIGeneratedFlashcards {
  studyGuide: StudyGuideSection[];
  flashcards: {
    front: string;
    back: string;
    format?: FlashcardFormat;
    options?: MultipleChoiceOption[];
    languageMeta?: FlashcardLanguageMeta;
    explanation?: string;
    tags: string[];
    difficulty: 'easy' | 'medium' | 'hard';
    importance: number; // 1-10
    kind: 'question';
  }[];
}

// ============================================
// EXAMES MICROSOFT
// ============================================
export interface ExamSkill {
  id: string;
  title: string;
  description: string;
  weight: number; // porcentagem no exame
  subSkills: string[];
}

export interface Exam {
  id?: string;
  name?: string;
  title?: string;
  code: string; // AI-200, AI-103
  skills: ExamSkill[];
  lastUpdated?: string;
  lastChecked?: string;
  sourceUrl?: string;
  description?: string;
  passingScore?: number;
}
