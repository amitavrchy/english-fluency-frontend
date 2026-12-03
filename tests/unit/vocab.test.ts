import { describe, expect, it } from "vitest";
import { demoWords } from "@/lib/api/demo/words";
import { demoPlacement, demoStories } from "@/lib/api/demo/stories";
import { libraryWords } from "@/lib/api/demo/library";
import { demoMissions } from "@/lib/api/demo/missions";
import { newSavedWord, reviewWord, reviewsBeforeDeadline } from "@/lib/learner/logic";
import { checkAnswer, markLetters } from "@/lib/vocab/answer";
import { estimateVocabulary } from "@/lib/vocab/placement";
import { buildSession, modeFor, newWordLimit, pairKey } from "@/lib/vocab/session";
import { buildStoryQuiz, parseParagraph, storyWordIds } from "@/lib/vocab/story";

const words = new Map(demoWords.map((word) => [word.id, word]));
const libraryIds = new Set(libraryWords.map((word) => word.id));
const today = "2026-12-03";

describe("deadline-aware spacing", () => {
  it("keeps every review before the event and lands the last one the day before", () => {
    let word = newSavedWord("w-deadline", "deadline", "x", today, { deadline: "2026-12-09" });
    const days: string[] = [];
    let day = today;
    for (let i = 0; i < 6 && word.due < "2026-12-09"; i++) {
      day = word.due;
      word = reviewWord(word, "good", day);
      days.push(word.due);
    }
    expect(days.every((d) => d <= "2026-12-09")).toBe(true);
    expect(days).toContain("2026-12-08");
  });
  it("uses normal spacing without a deadline", () => {
    const word = reviewWord(reviewWord(newSavedWord("a", "a", "a", today), "good", today), "good", "2026-12-04");
    expect(word.due).toBe("2026-12-10");
  });
  it("counts reviews that fit before the deadline", () => {
    expect(reviewsBeforeDeadline(today, "2026-12-09")).toBeGreaterThanOrEqual(4);
  });
});

describe("answers", () => {
  it("accepts exact answers regardless of case and spaces", () => {
    expect(checkAnswer("  Deadline ", "deadline").verdict).toBe("right");
  });
  it("treats one-letter slips as close", () => {
    expect(checkAnswer("recipt", "receipt").verdict).toBe("close");
    expect(checkAnswer("cat", "receipt").verdict).toBe("wrong");
  });
  it("marks missing and wrong letters", () => {
    const marks = markLetters("recipt", "receipt");
    expect(marks.map((m) => m.char).join("")).toBe("receipt");
    expect(marks.filter((m) => m.state !== "ok")).toHaveLength(1);
  });
});

describe("session", () => {
  const saved = (id: string, reps = 0, extra = {}) => ({ ...newSavedWord(id, id, id, today), reps, ...extra });

  it("never introduces look-alikes together", () => {
    const plan = buildSession({ saved: [saved("w-borrow"), saved("w-lend")], words, today, maxNew: 5 });
    expect(plan.newIds).toEqual(["w-borrow"]);
    expect(plan.deferredIds).toEqual(["w-lend"]);
  });
  it("defers a look-alike while its partner is still being learned", () => {
    const plan = buildSession({ saved: [saved("w-borrow", 1, { due: "2026-12-10" }), saved("w-lend")], words, today, maxNew: 5 });
    expect(plan.deferredIds).toEqual(["w-lend"]);
  });
  it("meets a new word, then checks it two cards later", () => {
    const plan = buildSession({
      saved: [saved("w-queue"), saved("w-delay", 2, { due: today }), saved("w-refund", 3, { due: today, interval: 6 })],
      words,
      today,
      maxNew: 5,
    });
    const meet = plan.cards.findIndex((card) => card.key === "w-queue:meet");
    const check = plan.cards.findIndex((card) => card.key === "w-queue:check");
    expect(check - meet).toBeGreaterThanOrEqual(2);
  });
  it("compares look-alikes once both are known", () => {
    const plan = buildSession({ saved: [saved("w-borrow", 3, { due: "2027-01-01" }), saved("w-lend", 3, { due: "2027-01-01" })], words, today, maxNew: 5 });
    expect(plan.cards.map((card) => card.mode)).toEqual(["compare"]);
    const again = buildSession({ saved: [saved("w-borrow", 3, { due: "2027-01-01" }), saved("w-lend", 3, { due: "2027-01-01" })], words, today, maxNew: 5, compared: [pairKey("w-borrow", "w-lend")] });
    expect(again.cards).toEqual([]);
  });
  it("moves from recognition to production as a word gets stronger", () => {
    expect(modeFor(saved("w-queue", 1), words.get("w-queue"))).toBe("choice");
    expect(modeFor(saved("w-queue", 2), words.get("w-queue"))).toBe("gap");
    expect(["type", "gap", "say"]).toContain(modeFor(saved("w-queue", 4), words.get("w-queue")));
    expect(modeFor(saved("c-x", 2, { custom: true }), undefined)).toBe("type");
  });
  it("spreads mission words so they're all met before the date", () => {
    const fresh = Array.from({ length: 20 }, (_, i) => saved(`w${i}`, 0, { deadline: "2026-12-08" }));
    expect(newWordLimit(fresh, today)).toBe(5);
  });
});

describe("placement", () => {
  const set = demoPlacement;
  it("estimates higher when more real words are known", () => {
    const low = estimateVocabulary(set, new Set(set.bands[0].words));
    const high = estimateVocabulary(set, new Set(set.bands.slice(0, 3).flatMap((b) => b.words)));
    expect(high.estimate).toBeGreaterThan(low.estimate);
    expect(low.estimate).toBe(1000);
  });
  it("corrects for ticking made-up words", () => {
    const honest = estimateVocabulary(set, new Set(set.bands.slice(0, 2).flatMap((b) => b.words)));
    const guessy = estimateVocabulary(set, new Set([...set.bands.slice(0, 2).flatMap((b) => b.words), ...set.pseudo.slice(0, set.pseudo.length / 2)]));
    expect(guessy.estimate).toBeLessThan(honest.estimate);
    expect(guessy.falseAlarmRate).toBe(0.5);
  });
});

describe("stories", () => {
  it("parses marked words", () => {
    expect(parseParagraph("আমি [[confident|w-confident]]।")).toEqual([
      { kind: "text", text: "আমি " },
      { kind: "word", text: "confident", wordId: "w-confident" },
      { kind: "text", text: "।" },
    ]);
  });
  it("every story word and mission word exists in the dictionary", () => {
    for (const story of demoStories) for (const id of storyWordIds(story)) expect(words.has(id), `${story.id}: ${id}`).toBe(true);
    for (const mission of demoMissions) for (const id of mission.wordIds) expect(words.has(id) || libraryIds.has(id), `${mission.id}: ${id}`).toBe(true);
  });
  it("builds a quiz question per word with the answer among four options", () => {
    for (const story of demoStories) {
      const quiz = buildStoryQuiz(story, words);
      expect(quiz.length).toBe(storyWordIds(story).length);
      for (const question of quiz) {
        expect(question.options).toContain(question.answer);
        expect(new Set(question.options).size).toBe(4);
      }
    }
  });
  it("every example sentence contains its gap answer", () => {
    for (const word of demoWords) {
      const example = word.examples![0];
      expect(example.en.toLowerCase(), word.lemma).toContain(example.answer.toLowerCase());
    }
  });
});

describe("word bank", () => {
  it("has unique ids and unique Bangla meanings", () => {
    const ids = demoWords.map((word) => word.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    const meanings = demoWords.map((word) => word.meanings[0].bnMeaning);
    expect(meanings.filter((m, i) => meanings.indexOf(m) !== i)).toEqual([]);
  });
  it("look-alike links point both ways", () => {
    for (const word of demoWords) for (const other of word.confusableWith ?? []) expect(words.get(other)?.confusableWith, word.id).toContain(word.id);
  });
});

describe("rehearsals", () => {
  it("every rehearsal a mission step links to exists, and ids are unique", async () => {
    const { demoRehearsals } = await import("@/lib/api/demo/rehearsals");
    const ids = demoRehearsals.map((r) => r.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    for (const mission of demoMissions)
      for (const step of mission.steps.filter((s) => s.kind === "rehearse"))
        expect(ids, `${mission.id}: ${step.href}`).toContain(step.href.replace("/rehearse/", ""));
  });
});
