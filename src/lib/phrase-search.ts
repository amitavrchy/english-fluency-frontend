import type { MissionId, Phrase } from "@/lib/api/types";

const normalise = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFC")
    .replace(/[?.,!।“”"']/g, " ")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Rule-based search over curated phrases. Matches Bangla script, romanised Bangla ("deri hobe")
 * and the English variants. Each query word must appear somewhere; Bangla matches rank first.
 */
export function searchPhrases(phrases: Phrase[], query: string, mission?: MissionId): Phrase[] {
  const pool = mission ? phrases.filter((phrase) => phrase.missionIds.includes(mission)) : phrases;
  const q = normalise(query);
  if (!q) return pool;
  const terms = q.split(" ");

  const scored = pool
    .map((phrase) => {
      const bn = normalise(phrase.bn);
      const roman = phrase.roman.map(normalise).join(" | ");
      const en = normalise(phrase.variants.map((variant) => variant.en).join(" ") + " " + phrase.situation);
      let score = 0;
      for (const term of terms) {
        if (bn.includes(term)) score += 3;
        else if (roman.includes(term)) score += 2;
        else if (en.includes(term)) score += 1;
        else return null;
      }
      return { phrase, score };
    })
    .filter((entry): entry is { phrase: Phrase; score: number } => entry !== null);

  return scored.sort((a, b) => b.score - a.score).map((entry) => entry.phrase);
}
