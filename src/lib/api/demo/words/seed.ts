import type { CefrLevel } from "../../types";

export interface Seed {
  lemma: string;
  pos: string;
  level: CefrLevel;
  ipa: string;
  say: string;
  stress: string;
  bn: string;
  en: string;
  chunks: [en: string, bn: string][];
  ex: [en: string, bn: string, answer: string];
  hook?: string;
  trap?: string;
  note?: string;
  conf?: string[];
  compare?: string;
}

type Extra = Pick<Seed, "hook" | "trap" | "note" | "conf" | "compare">;

/**
 * Compact authoring helper for editors.
 * chunks: "meet a deadline=সময়মতো শেষ করা; miss a deadline=সময়মতো না পারা"
 * ex: "English sentence | বাংলা অনুবাদ | exact form used"
 */
export function w(
  lemma: string,
  pos: string,
  level: CefrLevel,
  ipa: string,
  say: string,
  stress: string,
  bn: string,
  en: string,
  chunks: string,
  ex: string,
  extra: Extra = {},
): Seed {
  const [exEn, exBn, answer] = ex.split("|").map((part) => part.trim());
  return {
    lemma,
    pos,
    level,
    ipa,
    say,
    stress,
    bn,
    en,
    chunks: chunks.split(";").map((chunk) => {
      const [en, bn] = chunk.split("=").map((part) => part.trim());
      return [en, bn] as [string, string];
    }),
    ex: [exEn, exBn, answer ?? lemma],
    ...extra,
  };
}
