/** Speaking metrics computed in the browser from the transcript and the answer timer. No AI. */

const FILLERS = ["um", "umm", "uh", "uhh", "er", "erm", "hmm", "like", "actually", "basically", "you know", "i mean", "so so"];

export function countWords(text: string): number {
  const words = text.trim().match(/[A-Za-z']+/g);
  return words ? words.length : 0;
}

/** Counts filler words and phrases. "like" only counts when it isn't followed by "to" (I'd like to…). */
export function countFillers(text: string): number {
  const lower = ` ${text.toLowerCase().replace(/[^a-z' ]+/g, " ")} `;
  let count = 0;
  for (const filler of FILLERS) {
    const pattern = filler === "like" ? / like (?!to )/g : new RegExp(` ${filler} `, "g");
    count += (lower.match(pattern) ?? []).length;
  }
  return count;
}

export function wordsPerMinute(text: string, seconds: number): number {
  if (seconds < 3) return 0;
  return Math.round((countWords(text) / seconds) * 60);
}
