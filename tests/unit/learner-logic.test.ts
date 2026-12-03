import { describe, expect, it } from "vitest";
import { demoMissions } from "@/lib/api/demo/missions";
import {
  addDays,
  currentStreak,
  daysBetween,
  newSavedWord,
  planForToday,
  reviewWord,
  toBanglaDigits,
} from "@/lib/learner/logic";

const mission = demoMissions.find((item) => item.id === "job-interview")!;

describe("dates", () => {
  it("adds days across month ends", () => {
    expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
    expect(daysBetween("2026-12-03", "2026-12-10")).toBe(7);
    expect(daysBetween("2026-12-03", "2026-12-01")).toBe(-2);
  });
});

describe("streak", () => {
  const day = { minutes: 3, steps: 0, reviews: 0 };
  it("counts back from today", () => {
    expect(currentStreak({ "2026-12-03": day, "2026-12-02": day, "2026-11-30": day }, "2026-12-03")).toBe(2);
  });
  it("keeps yesterday's streak alive before today's practice", () => {
    expect(currentStreak({ "2026-12-02": day, "2026-12-01": day }, "2026-12-03")).toBe(2);
  });
  it("is zero after a missed day", () => {
    expect(currentStreak({ "2026-12-01": day }, "2026-12-03")).toBe(0);
  });
});

describe("planForToday", () => {
  it("spreads remaining steps over the days left, at most three a day", () => {
    expect(planForToday(mission, [], 6).steps).toHaveLength(1);
    expect(planForToday(mission, [], 2).steps).toHaveLength(3);
    expect(planForToday(mission, [], 0).steps).toHaveLength(3);
  });
  it("tops today up towards the daily goal, up to three steps", () => {
    const plan = planForToday(mission, [], 6, 10);
    expect(plan.steps).toHaveLength(3);
    expect(planForToday(mission, [], 30, 4).steps).toHaveLength(1);
  });
  it("skips done steps", () => {
    expect(planForToday(mission, ["ji-1"], 10).steps[0].id).toBe("ji-2");
  });
  it("keeps steps finished today on today's list", () => {
    const plan = planForToday(mission, ["ji-1"], 6, 0, ["ji-1"]);
    expect(plan.steps.map((step) => step.id)).toEqual(["ji-1"]);
  });
  it("repeats the last rehearsal when everything is done", () => {
    const plan = planForToday(mission, mission.steps.map((step) => step.id), 3);
    expect(plan.isRepeat).toBe(true);
    expect(plan.steps[0].kind).toBe("rehearse");
  });
});

describe("reviewWord", () => {
  const word = newSavedWord("w", "deadline", "শেষ সময়সীমা", "2026-12-03");
  it("grows the interval on success", () => {
    const first = reviewWord(word, "good", "2026-12-03");
    expect(first.due).toBe("2026-12-04");
    const second = reviewWord(first, "good", "2026-12-04");
    expect(second.due).toBe("2026-12-10");
  });
  it("resets on a lapse", () => {
    const learned = reviewWord(reviewWord(word, "good", "2026-12-03"), "good", "2026-12-04");
    const lapsed = reviewWord(learned, "again", "2026-12-10");
    expect(lapsed).toMatchObject({ reps: 0, due: "2026-12-10" });
    expect(lapsed.ease).toBeLessThan(learned.ease);
  });
});

it("formats Bangla digits", () => {
  expect(toBanglaDigits(2026)).toBe("২০২৬");
});
