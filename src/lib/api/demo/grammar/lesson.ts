import type { CefrLevel, GrammarLesson } from "../../types";

/**
 * Compact lesson authoring. Body lines:
 *   R: rule in English | rule in Bangla
 *   E: example | Bangla
 *   M: wrong | right | why, in Bangla
 *   Q: sentence with ___ | option / option / option | answer
 */
export function lesson(slug: string, title: string, bnTitle: string, level: CefrLevel, intro: string, body: string): GrammarLesson {
  const result: GrammarLesson = { slug, title, bnTitle, level, intro, rules: [], examples: [], mistakes: [], quiz: [] };
  for (const raw of body.split("\n")) {
    const line = raw.trim();
    if (line.length < 3) continue;
    const kind = line.slice(0, 2);
    const parts = line
      .slice(2)
      .split("|")
      .map((part) => part.trim());
    if (kind === "R:") result.rules.push({ en: parts[0], bn: parts[1] ?? "" });
    else if (kind === "E:") result.examples.push({ en: parts[0], bn: parts[1] ?? "" });
    else if (kind === "M:") result.mistakes.push({ wrong: parts[0], right: parts[1], bnWhy: parts[2] ?? "" });
    else if (kind === "Q:") result.quiz.push({ prompt: parts[0], options: parts[1].split("/").map((option) => option.trim()), answer: parts[2] });
  }
  return result;
}
