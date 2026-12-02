// Response shapes of english-fluency-backend (see its Swagger docs at /api/docs).

export type CefrLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

export interface ApiEnvelope<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiErrorBody {
  success: false;
  statusCode: number;
  code: string;
  message: string;
  errors?: Record<string, string[]>;
}

export interface Paged<T> {
  items: T[];
  meta?: PaginationMeta;
}

export interface WordMeaning {
  id: string;
  position: number;
  bnMeaning: string;
  enDefinition: string;
}

export interface Word {
  id: string;
  lemma: string;
  partOfSpeech: string;
  level: CefrLevel;
  ipa: string | null;
  banglaPronunciation: string | null;
  audioUrl: string | null;
  frequencyRank: number | null;
  bnLearnerNote: string | null;
  meanings: WordMeaning[];
}

export interface ShadowingSentence {
  id: string;
  text: string;
  bnTranslation: string;
  ipa: string | null;
  audioUrl: string;
  durationMs: number;
  level: CefrLevel;
  topic: string | null;
}

export interface SpeakingPrompt {
  id: string;
  prompt: string;
  bnPrompt: string | null;
  topic: string | null;
  level: CefrLevel;
  prepSeconds: number;
  speakSeconds: number;
  usefulPhrases: { en: string; bn?: string }[];
}

export interface GrammarTopicSummary {
  id: string;
  slug: string;
  title: string;
  bnTitle: string | null;
  level: CefrLevel;
}
