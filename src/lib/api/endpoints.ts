import { apiGetPage } from "./client";
import type {
  CefrLevel,
  GrammarTopicSummary,
  ShadowingSentence,
  SpeakingPrompt,
  Word,
} from "./types";

export const listWords = (params: { level?: CefrLevel; q?: string; page?: number } = {}) =>
  apiGetPage<Word>("/vocabulary/words", params);

export const listShadowing = (params: { level?: CefrLevel } = {}) =>
  apiGetPage<ShadowingSentence>("/speaking/shadowing", params);

export const listPrompts = (params: { level?: CefrLevel } = {}) =>
  apiGetPage<SpeakingPrompt>("/speaking/prompts", params);

export const listGrammarTopics = (params: { level?: CefrLevel } = {}) =>
  apiGetPage<GrammarTopicSummary>("/grammar/topics", params);
