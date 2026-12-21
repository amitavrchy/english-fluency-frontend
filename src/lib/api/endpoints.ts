import { siteConfig } from "@/config/site";
import { searchPhrases as searchPhraseList } from "@/lib/phrase-search";
import { ApiError, apiGet, apiGetPage, apiPost } from "./client";
import { demoGrammar, demoPrompts, demoShadowing, demoWords, grammarLessons } from "./demo/content";
import { demoFixes } from "./demo/fixes";
import { demoMissions } from "./demo/missions";
import { demoPhrases } from "./demo/phrases";
import { demoRehearsals } from "./demo/rehearsals";
import { basicWords } from "./demo/basic-words";
import { libraryStories, librarySeries, libraryWords } from "./demo/library";
import { demoPlacement, demoSoundPairs, demoStories } from "./demo/stories";
import type {
  BanglishFix,
  CefrLevel,
  GrammarLesson,
  GrammarTopicSummary,
  Mission,
  MissionId,
  Paged,
  Phrase,
  PlacementSet,
  SoundPair,
  Story,
  StorySeries,
  Rehearsal,
  ShadowingSentence,
  SpeakingPrompt,
  AuthMeResponse,
  AuthResponse,
  BillingPlansResponse,
  MyPaymentsResponse,
  PaymentRequestItem,
  Word,
} from "./types";

/** Demo content behaves like the API: async, filtered, shaped the same. */
const demo = <T>(value: T): Promise<T> => Promise.resolve(value);
const page = <T>(items: T[]): Paged<T> => ({ items });
const byLevel = <T extends { level?: CefrLevel }>(items: T[], level?: CefrLevel) =>
  level ? items.filter((item) => item.level === level) : items;

/** Core dictionary plus the story library's intermediate and advanced words. */
const levelOrder: Record<CefrLevel, number> = { C1: 0, C2: 1, B2: 2, B1: 3, A2: 4, A1: 5 };
/** Advanced words first: most learners already know A1–B1. */
const everyday = basicWords(new Set([...demoWords, ...libraryWords].map((word) => word.lemma.toLowerCase())));
const allWords: Word[] = [...libraryWords, ...demoWords, ...everyday].sort((a, b) => levelOrder[a.level] - levelOrder[b.level]);
const wordById = new Map(allWords.map((word) => [word.id, word]));
/** Everyday stories first, then the story library's chapter series. */
const allStories: Story[] = [...demoStories, ...libraryStories];

export const listWords = (params: { level?: CefrLevel; q?: string; page?: number } = {}) => {
  if (!siteConfig.demoContent) return apiGetPage<Word>("/vocabulary/words", params);
  const q = params.q?.toLowerCase();
  return demo(
    page(
      byLevel(allWords, params.level).filter(
        (word) => !q || word.lemma.includes(q) || word.meanings.some((m) => m.bnMeaning.includes(q)),
      ),
    ),
  );
};

export const listShadowing = (params: { level?: CefrLevel } = {}) =>
  siteConfig.demoContent
    ? demo(page(byLevel(demoShadowing, params.level)))
    : apiGetPage<ShadowingSentence>("/speaking/shadowing", params);

export const listPrompts = (params: { level?: CefrLevel } = {}) =>
  siteConfig.demoContent
    ? demo(page(byLevel(demoPrompts, params.level)))
    : apiGetPage<SpeakingPrompt>("/speaking/prompts", params);

export const listGrammarTopics = (params: { level?: CefrLevel } = {}) =>
  siteConfig.demoContent
    ? demo(page(byLevel(demoGrammar, params.level)))
    : apiGetPage<GrammarTopicSummary>("/grammar/topics", params);

/** A full grammar lesson; null when the topic has no lesson yet. */
export const getGrammarLesson = async (slug: string) => {
  if (!siteConfig.demoContent) {
    try {
      return await apiGet<GrammarLesson>(`/life/grammar-lessons/${slug}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  }
  return grammarLessons.find((item) => item.slug === slug) ?? null;
};

// Life features (backend: `/life/*`, to be added).

export const listMissions = () =>
  siteConfig.demoContent ? demo(demoMissions) : apiGet<Mission[]>("/life/missions");

export const searchPhrases = (params: { q?: string; mission?: MissionId; level?: CefrLevel } = {}) =>
  siteConfig.demoContent
    ? demo(byLevel(searchPhraseList(demoPhrases, params.q ?? "", params.mission), params.level))
    : apiGet<Phrase[]>("/life/phrases", params);

export const listRehearsals = (params: { level?: CefrLevel } = {}) =>
  siteConfig.demoContent ? demo(byLevel(demoRehearsals, params.level)) : apiGet<Rehearsal[]>("/life/rehearsals", params);

export const getRehearsal = async (id: string) => {
  if (!siteConfig.demoContent) {
    try {
      return await apiGet<Rehearsal>(`/life/rehearsals/${id}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  }
  return demoRehearsals.find((rehearsal) => rehearsal.id === id) ?? null;
};

export const listFixes = (params: { level?: CefrLevel } = {}) =>
  siteConfig.demoContent ? demo(byLevel(demoFixes, params.level)) : apiGet<BanglishFix[]>("/life/fixes", params);

/** Dictionary entries for saved words (review sessions, stories). */
export const getWords = (ids: string[]) =>
  siteConfig.demoContent
    ? demo(ids.map((id) => wordById.get(id)).filter((word): word is Word => !!word))
    : apiGet<Word[]>("/life/words", { ids: ids.join(",") });

/** Every word in the dictionary; used for distractors and look-ups. */
export const listAllWords = () =>
  siteConfig.demoContent ? demo(allWords) : apiGet<Word[]>("/life/words/all");

export const listStories = (params: { level?: CefrLevel } = {}) =>
  siteConfig.demoContent ? demo(byLevel(allStories, params.level)) : apiGet<Story[]>("/life/stories", params);

/** Chapter series of the story library, in reading order. */
export const listStorySeries = (params: { level?: CefrLevel } = {}) =>
  siteConfig.demoContent ? demo(byLevel(librarySeries, params.level)) : apiGet<StorySeries[]>("/life/story-series", params);

export const getStory = async (id: string) => {
  if (!siteConfig.demoContent) {
    try {
      return await apiGet<Story>(`/life/stories/${id}`);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) return null;
      throw err;
    }
  }
  return allStories.find((story) => story.id === id) ?? null;
};

export const getPlacementSet = () =>
  siteConfig.demoContent ? demo(demoPlacement) : apiGet<PlacementSet>("/life/placement");

export const listSoundPairs = (params: { level?: CefrLevel } = {}) =>
  siteConfig.demoContent ? demo(byLevel(demoSoundPairs, params.level)) : apiGet<SoundPair[]>("/life/sound-pairs", params);

// Auth & Billing endpoints

export const authRegister = (payload: { name: string; email: string; password: string }) =>
  apiPost<AuthResponse>("/auth/register", payload);

export const authLogin = (payload: { email: string; password: string }) =>
  apiPost<AuthResponse>("/auth/login", payload);

export const authMe = () => apiGet<AuthMeResponse>("/auth/me");

export const getBillingPlans = () => apiGet<BillingPlansResponse>("/billing/plans");

export const submitBkashPayment = (payload: { transactionId: string; senderPhone?: string }) =>
  apiPost<PaymentRequestItem>("/billing/bkash-submit", payload);

export const getMyPayments = () => apiGet<MyPaymentsResponse>("/billing/my-payments");
