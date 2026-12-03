import { demoWords as coreWords } from "../words";
import { compileBooks } from "./build";
import { books } from "./books";
import { enrichment } from "./enrich";

const known = new Map(coreWords.map((word) => [word.lemma.toLowerCase(), word.id]));
const compiled = compileBooks(books, known);

// Give enriched words an English definition and a gap-fill example.
const byLemma = new Map(compiled.words.map((word) => [word.lemma.toLowerCase(), word]));
const enrichMissing: string[] = [];
for (const line of enrichment.trim().split("\n")) {
  const [lemma, definition, example, bn] = line.split("|").map((part) => part.trim());
  const word = byLemma.get(lemma.toLowerCase());
  if (!word) {
    enrichMissing.push(lemma);
    continue;
  }
  const stem = lemma.toLowerCase().slice(0, Math.max(4, lemma.length - 2));
  const answer = example.split(/[^A-Za-z'-]+/).find((token) => token.toLowerCase().startsWith(stem)) ?? lemma;
  word.meanings[0].enDefinition = definition;
  word.examples = [{ en: example, bn, answer }];
}

/** Chapter stories from the story library. */
export const libraryStories = compiled.stories;
/** Intermediate and advanced words, each first met inside a story. */
export const libraryWords = compiled.words;
export const librarySeries = compiled.series;
export const libraryMissing = compiled.missing;
/** Enrichment lemmas that are not in the library; a test keeps this empty. */
export const libraryEnrichMissing = enrichMissing;
