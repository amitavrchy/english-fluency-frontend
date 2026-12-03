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
  /** Stress pattern in capitals, e.g. "DEAD-line". */
  stress?: string;
  /** Common partners: learn "meet a deadline", not just "deadline". */
  chunks?: { en: string; bn: string }[];
  /** Example with the exact form of the word used, for gap-fill review. */
  examples?: { en: string; bn: string; answer: string }[];
  /** Editor-written Bangla memory hook (keyword method). */
  bnHook?: string;
  /** A sound Bangla speakers often get wrong in this word. */
  soundTrap?: string;
  /** Words easily mixed up with this one; never introduced in the same session. */
  confusableWith?: string[];
  /** Shown once both words are known well. */
  compareNote?: string;
  /** Where a story-library word was first met: the Bangla sentence and the story. */
  context?: { bn: string; storyId: string };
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

/** A full grammar lesson, explained against Bangla. */
export interface GrammarLesson {
  slug: string;
  title: string;
  bnTitle: string;
  level: CefrLevel;
  /** Why it matters, in Bangla. */
  intro: string;
  rules: { en: string; bn: string }[];
  examples: { en: string; bn: string }[];
  mistakes: { wrong: string; right: string; bnWhy: string }[];
  quiz: { prompt: string; options: string[]; answer: string }[];
}

export interface GrammarTopicSummary {
  id: string;
  slug: string;
  title: string;
  bnTitle: string | null;
  level: CefrLevel;
}

// ---------------------------------------------------------------------------
// Life features. Served from the bundled demo set until the backend adds
// `/life/*` endpoints with these shapes.
// ---------------------------------------------------------------------------

export type MissionId =
  | "job-interview"
  | "ielts-speaking"
  | "visa-interview"
  | "client-call"
  | "office"
  | "going-abroad"
  | "call-centre"
  | "presentation"
  | "doctor-visit"
  | "new-neighbours"
  | "salary-talk"
  | "study-abroad"
  | "ielts-writing"
  | "lead-meetings"
  | "public-speaking"
  | "settle-abroad"
  | "airport-travel"
  | "freelance-work"
  | "remote-job"
  | "sales-pitch"
  | "university-life"
  | "care-work"
  | "social-events"
  | "police-legal";

export type StepKind = "phrases" | "rehearse" | "fixes" | "shadow" | "words" | "prompt" | "grammar" | "story";

export interface MissionStep {
  id: string;
  kind: StepKind;
  title: string;
  bnTitle: string;
  minutes: number;
  /** Where the step opens, e.g. `/rehearse/hr-interview`. */
  href: string;
}

export interface Mission {
  id: MissionId;
  title: string;
  bnTitle: string;
  /** Who it is for, in plain words. */
  forWhom: string;
  /** Question shown when picking the date. */
  dateQuestion: string;
  steps: MissionStep[];
  /** The words this event needs, learned before the date. */
  wordIds: string[];
}

export type Register = "casual" | "polite" | "formal";

export interface PhraseVariant {
  en: string;
  register: Register;
  note?: string;
}

export interface Phrase {
  /** CEFR level; set where the demo set is assembled. */
  level?: CefrLevel;
  id: string;
  /** What the learner wants to say, in Bangla. */
  bn: string;
  /** Romanised Bangla keywords so "deri hobe" finds it. */
  roman: string[];
  situation: string;
  missionIds: MissionId[];
  variants: PhraseVariant[];
}

export interface RehearsalLine {
  speaker: "them" | "you";
  en: string;
  bn?: string;
  /** For "you" lines: starters the learner can lean on. */
  hints?: string[];
  /** For "you" lines: answer time. */
  seconds?: number;
}

export interface Rehearsal {
  /** CEFR level; set where the demo set is assembled. */
  level?: CefrLevel;
  id: string;
  missionId: MissionId;
  title: string;
  bnTitle: string;
  partner: { name: string; role: string };
  minutes: number;
  lines: RehearsalLine[];
}

export interface BanglishFix {
  /** CEFR level; set where the demo set is assembled. */
  level?: CefrLevel;
  id: string;
  wrong: string;
  right: string;
  /** Why, in Bangla. */
  bnWhy: string;
  category: "office" | "daily" | "introductions" | "grammar";
}

/** A Bangla story with English target words. Markup: [[surface form|wordId]]. */
export interface Story {
  id: string;
  title: string;
  bnTitle: string;
  blurb: string;
  level: CefrLevel;
  minutes: number;
  missionId?: MissionId;
  paragraphs: string[];
  /** Story-library series this story is a chapter of. */
  series?: { id: string; title: string; bnTitle: string; chapter: number };
}

/** A series of chapter stories in the story library, read in order. */
export interface StorySeries {
  id: string;
  title: string;
  bnTitle: string;
  blurb: string;
  level: CefrLevel;
  theme: string;
  storyIds: string[];
  wordCount: number;
}

export interface PlacementSet {
  /** Real words by frequency band; each band stands for 1,000 words. */
  bands: { from: number; to: number; words: string[] }[];
  /** Made-up words. Ticking them lowers the estimate. */
  pseudo: string[];
}

export interface SoundPair {
  /** CEFR level; set where the demo set is assembled. */
  level?: CefrLevel;
  id: string;
  contrast: string;
  a: string;
  b: string;
  bnTip: string;
}
