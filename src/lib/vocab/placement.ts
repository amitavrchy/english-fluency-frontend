import type { CefrLevel, PlacementSet } from "@/lib/api/types";

export interface PlacementResult {
  /** Estimated number of known word families among the most frequent 5,000. */
  estimate: number;
  level: CefrLevel;
  /** Share of made-up words ticked. */
  falseAlarmRate: number;
  bands: { from: number; to: number; known: number }[];
}

/**
 * Yes/no vocabulary test with made-up words (after Meara). Every band's hit rate is scaled down
 * by the share of made-up words ticked, so over-claiming lowers the whole estimate, including
 * bands where every real word was ticked. The corrected rate times the band's size gives the estimate.
 */
export function estimateVocabulary(set: PlacementSet, ticked: Set<string>): PlacementResult {
  const falseAlarms = set.pseudo.filter((word) => ticked.has(word)).length;
  const falseAlarmRate = set.pseudo.length ? falseAlarms / set.pseudo.length : 0;
  const bands = set.bands.map((band) => {
    const hits = band.words.filter((word) => ticked.has(word)).length / band.words.length;
    const corrected = Math.max(0, hits * (1 - falseAlarmRate));
    return { from: band.from, to: band.to, known: Math.round(corrected * (band.to - band.from + 1)) };
  });
  const estimate = bands.reduce((sum, band) => sum + band.known, 0);
  const level: CefrLevel =
    estimate < 800 ? "A1" : estimate < 1600 ? "A2" : estimate < 2600 ? "B1" : estimate < 3600 ? "B2" : estimate < 4500 ? "C1" : "C2";
  return { estimate, level, falseAlarmRate, bands };
}
