import { describe, expect, it } from "vitest";
import { demoGrammar, grammarLessons } from "@/lib/api/demo/content";

describe("grammar lessons", () => {
  it("covers every level from A1 to C2 with many lessons", () => {
    expect(grammarLessons.length).toBeGreaterThanOrEqual(50);
    for (const level of ["A1", "A2", "B1", "B2", "C1", "C2"]) expect(grammarLessons.some((item) => item.level === level), level).toBe(true);
  });

  it("gives every lesson rules, examples, mistakes and a working quiz", () => {
    for (const item of grammarLessons) {
      expect(item.rules.length, item.slug).toBeGreaterThanOrEqual(2);
      expect(item.examples.length, item.slug).toBeGreaterThanOrEqual(3);
      expect(item.mistakes.length, item.slug).toBeGreaterThanOrEqual(2);
      expect(item.quiz.length, item.slug).toBeGreaterThanOrEqual(3);
      for (const question of item.quiz) expect(question.options, `${item.slug}: ${question.prompt}`).toContain(question.answer);
    }
  });

  it("has a lesson for every listed topic, with unique slugs", () => {
    const slugs = grammarLessons.map((item) => item.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const topic of demoGrammar) expect(slugs, topic.slug).toContain(topic.slug);
  });
});
