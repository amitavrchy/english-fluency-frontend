import { demoWords as coreWords } from "../words";
import { compileBooks } from "./build";
import { books } from "./books";

const known = new Map(coreWords.map((word) => [word.lemma.toLowerCase(), word.id]));
const compiled = compileBooks(books, known);

/** Chapter stories from the story library. */
export const libraryStories = compiled.stories;
/** Intermediate and advanced words, each first met inside a story. */
export const libraryWords = compiled.words;
export const librarySeries = compiled.series;
export const libraryMissing = compiled.missing;
