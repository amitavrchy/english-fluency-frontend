import { describe, expect, it } from "vitest";
import { libraryMissing, librarySeries, libraryStories, libraryWords } from "@/lib/api/demo/library";
import { demoWords } from "@/lib/api/demo/words";
import { storyWordIds } from "@/lib/vocab/story";

const all = new Map([...demoWords, ...libraryWords].map((word) => [word.id, word]));

describe("story library", () => {
  it("teaches at least 4,000 new upper-intermediate and advanced words", () => {
    expect(libraryWords.length).toBeGreaterThanOrEqual(4000);
    for (const word of libraryWords) expect(["B2", "C1", "C2"], word.id).toContain(word.level);
    const advanced = libraryWords.filter((word) => word.level === "C1" || word.level === "C2").length;
    expect(advanced / libraryWords.length).toBeGreaterThan(0.6);
  });

  it("has at least 100 chapter stories built on those words", () => {
    expect(libraryStories.length).toBeGreaterThanOrEqual(100);
    const counts = libraryStories.map((story) => storyWordIds(story).length);
    for (const [i, count] of counts.entries()) expect(count, libraryStories[i].id).toBeGreaterThanOrEqual(2);
    expect(counts.reduce((sum, count) => sum + count, 0) / counts.length).toBeGreaterThanOrEqual(10);
  });

  it("defines every word it uses", () => {
    expect(libraryMissing).toEqual([]);
    for (const story of libraryStories) for (const id of storyWordIds(story)) expect(all.has(id), `${story.id}: ${id}`).toBe(true);
  });

  it("gives every word a Bangla meaning and the sentence it was met in", () => {
    for (const word of libraryWords) {
      expect(word.meanings[0].bnMeaning.length, word.id).toBeGreaterThan(0);
      expect(word.context?.bn.length, word.id).toBeGreaterThan(0);
      expect(word.context?.bn, word.id).not.toContain("[[");
    }
  });

  it("keeps ids unique across the core dictionary and the library", () => {
    const ids = [...demoWords, ...libraryWords].map((word) => word.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(libraryStories.map((story) => story.id)).size).toBe(libraryStories.length);
  });

  it("lists every series chapter in order", () => {
    for (const series of librarySeries) {
      expect(series.storyIds.length, series.id).toBeGreaterThanOrEqual(8);
      series.storyIds.forEach((id, index) => expect(id).toBe(`${series.id}-${index + 1}`));
    }
  });
});

describe("story library enrichment", () => {
  it("only enriches words that exist, with the word inside its example", async () => {
    const { libraryEnrichMissing } = await import("@/lib/api/demo/library");
    expect(libraryEnrichMissing).toEqual([]);
    for (const word of libraryWords.filter((item) => item.examples?.length)) {
      const example = word.examples![0];
      expect(example.en.toLowerCase(), word.id).toContain(example.answer.toLowerCase());
    }
  });
});

describe("everyday words", () => {
  it("adds A1–B1 words with examples that contain the word", async () => {
    const { basicWords } = await import("@/lib/api/demo/basic-words");
    const list = basicWords(new Set([...demoWords, ...libraryWords].map((word) => word.lemma.toLowerCase())));
    expect(list.length).toBeGreaterThan(80);
    const ids = new Set([...demoWords, ...libraryWords].map((word) => word.id));
    for (const word of list) {
      expect(ids.has(word.id), word.id).toBe(false);
      expect(word.examples![0].en.toLowerCase(), word.id).toContain(word.examples![0].answer.toLowerCase());
    }
  });
});
