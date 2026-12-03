import type { CefrLevel, MissionId, Story, StorySeries, Word } from "../../types";

/**
 * The story library: series of chapter stories, each word defined where it first appears.
 *
 * Authoring markup inside chapter text (paragraphs are separated by a blank line):
 *   [[lemma:pos=বাংলা অর্থ]]            the word as written, defined here
 *   [[surface form|lemma:pos=বাংলা অর্থ]] another form, e.g. "negotiated|negotiate:v=..."
 *   [[surface form|lemma]]               a word defined in an earlier chapter or series
 * pos: n, v, adj, adv, ph (phrase, idiom or phrasal verb).
 * The compiler turns this into the app's story markup [[form|wordId]] and builds Word entries.
 */

export interface Chapter {
  title: string;
  bnTitle: string;
  blurb: string;
  text: string;
}

export interface Book {
  id: string;
  title: string;
  bnTitle: string;
  blurb: string;
  level: CefrLevel;
  theme: string;
  missionId?: MissionId;
  chapters: Chapter[];
}

export const chapter = (title: string, bnTitle: string, blurb: string, text: string): Chapter => ({ title, bnTitle, blurb, text });

export const book = (meta: Omit<Book, "chapters">, chapters: Chapter[]): Book => ({ ...meta, chapters });

const POS: Record<string, string> = { n: "NOUN", v: "VERB", adj: "ADJECTIVE", adv: "ADVERB", ph: "PHRASE" };

export const slug = (lemma: string) =>
  lemma
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const MARK = /\[\[([^\]]+?)\]\]/g;

export interface CompileResult {
  stories: Story[];
  words: Word[];
  series: StorySeries[];
  /** Markup that pointed at a word nobody defined. Must stay empty; a test checks it. */
  missing: string[];
}

/**
 * Compiles books into stories and words. A lemma already in `known` (the core dictionary)
 * links to that entry instead of making a new one.
 */
export function compileBooks(books: Book[], known: Map<string, string>): CompileResult {
  const words = new Map<string, Word>();
  const missing: string[] = [];
  const stories: Story[] = [];
  const series: StorySeries[] = [];

  for (const item of books) {
    const storyIds: string[] = [];
    const seriesWords = new Set<string>();
    item.chapters.forEach((chap, index) => {
      const id = `${item.id}-${index + 1}`;
      storyIds.push(id);
      const paragraphs = chap.text
        .trim()
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.replace(/\s*\n\s*/g, " ").trim())
        .filter(Boolean);

      const compiled = paragraphs.map((paragraph) =>
        paragraph.replace(MARK, (_whole, inner: string) => {
          const bar = inner.indexOf("|");
          const form = bar === -1 ? null : inner.slice(0, bar).trim();
          const spec = (bar === -1 ? inner : inner.slice(bar + 1)).trim();
          const eq = spec.indexOf("=");
          const head = eq === -1 ? spec : spec.slice(0, eq);
          const colon = head.lastIndexOf(":");
          const lemma = (colon === -1 ? head : head.slice(0, colon)).trim();
          const pos = colon === -1 ? "" : head.slice(colon + 1).trim();
          const bn = eq === -1 ? "" : spec.slice(eq + 1).trim();
          const surface = form ?? lemma;

          const knownId = known.get(lemma.toLowerCase());
          if (knownId) return `[[${surface}|${knownId}]]`;

          const wordId = `b-${slug(lemma)}`;
          if (!words.has(wordId)) {
            if (!bn) {
              missing.push(`${id}: ${lemma}`);
            } else {
              words.set(wordId, {
                id: wordId,
                lemma,
                partOfSpeech: POS[pos] ?? "PHRASE",
                level: item.level,
                ipa: null,
                banglaPronunciation: null,
                audioUrl: null,
                frequencyRank: null,
                bnLearnerNote: null,
                meanings: [{ id: `m-${wordId}`, position: 1, bnMeaning: bn, enDefinition: "" }],
                context: { bn: "", storyId: id },
              });
            }
          }
          seriesWords.add(wordId);
          return `[[${surface}|${wordId}]]`;
        }),
      );

      // The Bangla sentence each new word was first met in, for the word card.
      for (const paragraph of compiled) {
        for (const sentence of paragraph.split(/(?<=[।?!])\s+/)) {
          for (const match of sentence.matchAll(/\[\[([^|\]]+)\|([^\]]+)\]\]/g)) {
            const word = words.get(match[2]);
            if (word?.context && word.context.storyId === id && !word.context.bn) {
              word.context.bn = sentence.replace(/\[\[([^|\]]+)\|[^\]]+\]\]/g, "$1");
            }
          }
        }
      }

      stories.push({
        id,
        title: chap.title,
        bnTitle: chap.bnTitle,
        blurb: chap.blurb,
        level: item.level,
        minutes: Math.max(3, Math.round(compiled.join(" ").length / 450)),
        missionId: item.missionId,
        paragraphs: compiled,
        series: { id: item.id, title: item.title, bnTitle: item.bnTitle, chapter: index + 1 },
      });
    });
    series.push({
      id: item.id,
      title: item.title,
      bnTitle: item.bnTitle,
      blurb: item.blurb,
      level: item.level,
      theme: item.theme,
      storyIds,
      wordCount: seriesWords.size,
    });
  }

  return { stories, words: [...words.values()], series, missing };
}
