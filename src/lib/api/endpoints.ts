import { siteConfig } from "@/config/site";
import { searchPhrases as searchPhraseList } from "@/lib/phrase-search";
import { apiGet, apiGetPage } from "./client";
import { demoGrammar, demoPrompts, demoShadowing, demoWords } from "./demo/content";
import { demoFixes } from "./demo/fixes";
import { demoMissions } from "./demo/missions";
import { demoPhrases } from "./demo/phrases";
import { demoRehearsals } from "./demo/rehearsals";
import { demoPlacement, demoSoundPairs, demoStories } from "./demo/stories";
import type {
  BanglishFix,
  CefrLevel,
  GrammarTopicSummary,
  Mission,
  MissionId,
  Paged,
  Phrase,
  PlacementSet,
  SoundPair,
  Story,
  Rehearsal,
  ShadowingSentence,
  SpeakingPrompt,
  Word,
} from "./types";

/** Demo content behaves like the API: async, filtered, shaped the same. */
const demo = <T>(value: T): Promise<T> => Promise.resolve(value);
const page = <T>(items: T[]): Paged<T> => ({ items });
const byLevel = <T extends { level: CefrLevel }>(items: T[], level?: CefrLevel) =>
  level ? items.filter((item) => item.level === level) : items;

export const listWords = (params: { level?: CefrLevel; q?: string; page?: number } = {}) => {
  if (!siteConfig.demoContent) return apiGetPage<Word>("/vocabulary/words", params);
  const q = params.q?.toLowerCase();
  return demo(
    page(
      byLevel(demoWords, params.level).filter(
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

// Life features (backend: `/life/*`, to be added).

export const listMissions = () =>
  siteConfig.demoContent ? demo(demoMissions) : apiGet<Mission[]>("/life/missions");

export const searchPhrases = (params: { q?: string; mission?: MissionId } = {}) =>
  siteConfig.demoContent
    ? demo(searchPhraseList(demoPhrases, params.q ?? "", params.mission))
    : apiGet<Phrase[]>("/life/phrases", params);

export const listRehearsals = () =>
  siteConfig.demoContent ? demo(demoRehearsals) : apiGet<Rehearsal[]>("/life/rehearsals");

export const getRehearsal = async (id: string) => {
  if (!siteConfig.demoContent) return apiGet<Rehearsal>(`/life/rehearsals/${id}`);
  return demoRehearsals.find((rehearsal) => rehearsal.id === id) ?? null;
};

export const listFixes = () =>
  siteConfig.demoContent ? demo(demoFixes) : apiGet<BanglishFix[]>("/life/fixes");

/** Dictionary entries for saved words (review sessions, stories). */
export const getWords = (ids: string[]) =>
  siteConfig.demoContent
    ? demo(demoWords.filter((word) => ids.includes(word.id)))
    : apiGet<Word[]>("/vocabulary/words/by-ids", { ids: ids.join(",") });

/** Every word in the dictionary; used for distractors and look-ups. */
export const listAllWords = () =>
  siteConfig.demoContent ? demo(demoWords) : apiGet<Word[]>("/vocabulary/words/all");

export const listStories = () =>
  siteConfig.demoContent ? demo(demoStories) : apiGet<Story[]>("/life/stories");

export const getStory = async (id: string) => {
  if (!siteConfig.demoContent) return apiGet<Story>(`/life/stories/${id}`);
  return demoStories.find((story) => story.id === id) ?? null;
};

export const getPlacementSet = () =>
  siteConfig.demoContent ? demo(demoPlacement) : apiGet<PlacementSet>("/vocabulary/placement");

export const listSoundPairs = () =>
  siteConfig.demoContent ? demo(demoSoundPairs) : apiGet<SoundPair[]>("/speaking/sound-pairs");
