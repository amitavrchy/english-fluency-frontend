import { describe, expect, it } from "vitest";
import { demoPhrases } from "@/lib/api/demo/phrases";
import { searchPhrases } from "@/lib/phrase-search";

describe("searchPhrases", () => {
  it("finds phrases from Bangla script", () => {
    expect(searchPhrases(demoPhrases, "দেরি")[0].id).toBe("p-late");
  });
  it("finds phrases from romanised Bangla", () => {
    expect(searchPhrases(demoPhrases, "deri hobe")[0].id).toBe("p-late");
  });
  it("finds phrases from English", () => {
    expect(searchPhrases(demoPhrases, "salary").map((p) => p.id)).toContain("p-salary");
  });
  it("filters by mission", () => {
    const results = searchPhrases(demoPhrases, "", "visa-interview");
    expect(results.length).toBeGreaterThan(0);
    expect(results.every((p) => p.missionIds.includes("visa-interview"))).toBe(true);
  });
  it("returns nothing when a term matches nowhere", () => {
    expect(searchPhrases(demoPhrases, "deri zzzz")).toEqual([]);
  });
});

describe("phrase bank", () => {
  it("has unique ids, valid missions and at least one variant each", async () => {
    const { demoMissions } = await import("@/lib/api/demo/missions");
    const missionIds = new Set(demoMissions.map((m) => m.id));
    const ids = demoPhrases.map((p) => p.id);
    expect(ids.filter((id, i) => ids.indexOf(id) !== i)).toEqual([]);
    for (const phrase of demoPhrases) {
      expect(phrase.variants.length, phrase.id).toBeGreaterThan(0);
      for (const m of phrase.missionIds) expect(missionIds.has(m), `${phrase.id}: ${m}`).toBe(true);
    }
  });
  it("every mission has phrases", async () => {
    const { demoMissions } = await import("@/lib/api/demo/missions");
    for (const mission of demoMissions) expect(searchPhrases(demoPhrases, "", mission.id).length, mission.id).toBeGreaterThanOrEqual(4);
  });
});
