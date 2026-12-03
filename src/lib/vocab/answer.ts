/** Rule-based answer checking for typed recall. No AI. */

export const normaliseAnswer = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFC")
    .replace(/[’`]/g, "'")
    .replace(/[^a-z' -]/g, "")
    .replace(/\s+/g, " ")
    .trim();

export type Verdict = "right" | "close" | "wrong";

export interface LetterMark {
  char: string;
  state: "ok" | "wrong" | "missing";
}

function distance(a: string, b: string): number[][] {
  const d = Array.from({ length: a.length + 1 }, (_, i) => Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0)));
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
  }
  return d;
}

/**
 * Marks the expected word letter by letter against what was typed, so the learner sees exactly
 * which letters were wrong or missing (e.g. "recipt" → the missing "e" in "receipt").
 */
export function markLetters(typed: string, expected: string): LetterMark[] {
  const a = normaliseAnswer(typed);
  const b = normaliseAnswer(expected);
  const d = distance(a, b);
  const marks: LetterMark[] = [];
  let i = a.length;
  let j = b.length;
  while (j > 0) {
    if (i > 0 && d[i][j] === d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      marks.unshift({ char: b[j - 1], state: a[i - 1] === b[j - 1] ? "ok" : "wrong" });
      i--;
      j--;
    } else if (d[i][j] === d[i][j - 1] + 1) {
      marks.unshift({ char: b[j - 1], state: "missing" });
      j--;
    } else {
      i--;
    }
  }
  return marks;
}

export function checkAnswer(typed: string, expected: string | string[]): { verdict: Verdict; target: string } {
  const options = Array.isArray(expected) ? expected : [expected];
  const input = normaliseAnswer(typed);
  let best = { verdict: "wrong" as Verdict, target: options[0] };
  for (const option of options) {
    const target = normaliseAnswer(option);
    if (input === target) return { verdict: "right", target: option };
    const gap = distance(input, target)[input.length][target.length];
    const allowed = target.length >= 8 ? 2 : target.length >= 4 ? 1 : 0;
    if (input.length > 0 && gap <= allowed) best = { verdict: "close", target: option };
  }
  return best;
}
