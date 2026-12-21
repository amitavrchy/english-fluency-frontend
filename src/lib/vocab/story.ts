import type { Story, Word } from "@/lib/api/types";

export type Segment = { kind: "text"; text: string } | { kind: "word"; text: string; wordId: string };

const MARK = /\[\[([^|\]]+)\|([^\]]+)\]\]/g;

export function parseParagraph(paragraph: string): Segment[] {
  const segments: Segment[] = [];
  let last = 0;
  for (const match of paragraph.matchAll(MARK)) {
    const at = match.index ?? 0;
    if (at > last) segments.push({ kind: "text", text: paragraph.slice(last, at) });
    segments.push({ kind: "word", text: match[1], wordId: match[2] });
    last = at + match[0].length;
  }
  if (last < paragraph.length) segments.push({ kind: "text", text: paragraph.slice(last) });
  return segments;
}

/** Target words in order of first appearance. */
export function storyWordIds(story: Story): string[] {
  const ids: string[] = [];
  for (const paragraph of story.paragraphs ?? []) {
    for (const segment of parseParagraph(paragraph)) {
      if (segment.kind === "word" && !ids.includes(segment.wordId)) ids.push(segment.wordId);
    }
  }
  return ids;
}

export type QuizQuestion =
  | { kind: "meaning"; wordId: string; prompt: string; options: string[]; answer: string }
  | { kind: "gap"; wordId: string; before: string; after: string; options: string[]; answer: string };

/** Deterministic shuffle so a story's quiz is stable between renders. */
function shuffle<T>(items: T[], seed: string): T[] {
  let h = 0;
  for (const char of seed) h = (h * 31 + char.charCodeAt(0)) | 0;
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) | 0;
    const j = Math.abs(h) % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Builds the end-of-story check from the story itself, by rule: odd words ask for the Bangla
 * meaning, even words ask which word fits the gap in the sentence from the story.
 */
export function buildStoryQuiz(story: Story, words: Map<string, Word>): QuizQuestion[] {
  const ids = storyWordIds(story).filter((id) => words.has(id));
  const questions: QuizQuestion[] = [];
  ids.forEach((id, index) => {
    const word = words.get(id)!;
    const others = ids.filter((other) => other !== id);
    if (index % 2 === 0) {
      const answer = word.meanings?.[0]?.bnMeaning ?? "";
      if (!answer) return;
      const distractors = shuffle(others, id + "m")
        .map((other) => words.get(other)?.meanings?.[0]?.bnMeaning ?? "")
        .filter((bn) => bn && bn !== answer)
        .slice(0, 3);
      questions.push({ kind: "meaning", wordId: id, prompt: word.lemma, answer, options: shuffle([answer, ...distractors], id) });
    } else {
      const sentence = findSentence(story, id);
      if (!sentence) return;
      const distractors = shuffle(others, id + "g")
        .slice(0, 3)
        .map((other) => words.get(other)!.lemma);
      questions.push({
        kind: "gap",
        wordId: id,
        before: sentence.before,
        after: sentence.after,
        answer: word.lemma,
        options: shuffle([word.lemma, ...distractors], id),
      });
    }
  });
  return questions;
}

/** The sentence from the story around a target word, with other markup flattened. */
function findSentence(story: Story, wordId: string): { before: string; after: string } | null {
  for (const paragraph of story.paragraphs ?? []) {
    const segments = parseParagraph(paragraph);
    const at = segments.findIndex((segment) => segment.kind === "word" && segment.wordId === wordId);
    if (at === -1) continue;
    const flat = (items: Segment[]) => items.map((segment) => segment.text).join("");
    const before = flat(segments.slice(0, at));
    const after = flat(segments.slice(at + 1));
    const start = Math.max(before.lastIndexOf("।"), before.lastIndexOf("?"), before.lastIndexOf("!")) + 1;
    const endMatch = after.search(/[।?!]/);
    return {
      before: before.slice(start).trimStart(),
      after: endMatch === -1 ? after : after.slice(0, endMatch + 1),
    };
  }
  return null;
}
