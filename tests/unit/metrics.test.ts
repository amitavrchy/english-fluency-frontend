import { describe, expect, it } from "vitest";
import { countFillers, countWords, wordsPerMinute } from "@/lib/ai/metrics";

describe("speaking metrics", () => {
  it("counts words", () => {
    expect(countWords("I'm Rumana, and I work in sales.")).toBe(7);
  });
  it("counts fillers but not 'like to'", () => {
    expect(countFillers("Um, I actually, you know, like the job. I'd like to grow.")).toBe(4);
  });
  it("computes words per minute and ignores very short answers", () => {
    expect(wordsPerMinute("one two three four five six seven eight nine ten", 5)).toBe(120);
    expect(wordsPerMinute("hi", 1)).toBe(0);
  });
});
