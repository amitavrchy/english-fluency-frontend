import type { Word } from "@/lib/api/types";
import { type SavedWord, daysBetween } from "@/lib/learner/logic";

/**
 * meet: first contact, sound before spelling. choice: pick the English for a Bangla meaning.
 * gap: type the missing word in a real sentence. type: Bangla → English typed recall.
 * say: say it aloud, then self-check. compare: two easily confused words, side by side.
 */
export type CardMode = "meet" | "choice" | "gap" | "type" | "say" | "compare";

export interface SessionCard {
  key: string;
  wordId: string;
  mode: CardMode;
  /** For compare cards: the other word. */
  otherId?: string;
}

export interface SessionPlan {
  cards: SessionCard[];
  newIds: string[];
  reviewIds: string[];
  /** New words held back because a look-alike is still being learned. */
  deferredIds: string[];
}

export const pairKey = (a: string, b: string) => [a, b].sort().join("+");

const hash = (text: string) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7);

/** Production gets harder as a word gets stronger: choice → gap → type / say. */
export function modeFor(word: SavedWord, entry: Word | undefined): CardMode {
  const hasExample = !!entry?.examples?.length;
  if (word.reps <= 1) return "choice";
  if (word.reps === 2) return hasExample ? "gap" : "type";
  const rotation: CardMode[] = hasExample ? ["type", "gap", "say"] : ["type", "say"];
  return rotation[Math.abs(hash(word.id) + word.reps) % rotation.length];
}

/**
 * New words per day. With a mission date, the remaining new words are spread so all of them are
 * met two days before the event, leaving room for reviews. Otherwise five a day.
 */
export function newWordLimit(saved: SavedWord[], today: string): number {
  const fresh = saved.filter((word) => word.reps === 0 && !word.lapses && !word.firstSeen);
  const deadlines = fresh.map((word) => word.deadline).filter((date): date is string => !!date && date > today).sort();
  const seenToday = saved.filter((word) => word.firstSeen === today).length;
  let limit = 5;
  if (deadlines.length) {
    const daysLeft = Math.max(1, daysBetween(today, deadlines[0]) - 1);
    const withDeadline = fresh.filter((word) => word.deadline === deadlines[0]).length;
    limit = Math.min(10, Math.max(3, Math.ceil(withDeadline / daysLeft)));
  }
  return Math.max(0, limit - seenToday);
}

export function buildSession(options: {
  saved: SavedWord[];
  words: Map<string, Word>;
  today: string;
  maxNew: number;
  maxReview?: number;
  compared?: string[];
}): SessionPlan {
  const { saved, words, today, maxNew, maxReview = 25, compared = [] } = options;
  const byId = new Map(saved.map((word) => [word.id, word]));
  const urgency = (word: SavedWord) => `${word.deadline ?? "9999"}|${word.due}`;

  const reviews = saved
    .filter((word) => word.due <= today && (word.reps > 0 || word.lapses))
    .sort((a, b) => urgency(a).localeCompare(urgency(b)))
    .slice(0, maxReview);

  // Look-alikes are not learned together (semantic clustering interferes: Tinkham 1993, Waring 1997).
  const fresh = saved
    .filter((word) => word.reps === 0 && !word.lapses && word.due <= today)
    .sort((a, b) => `${a.deadline ?? "9999"}|${a.addedOn ?? ""}`.localeCompare(`${b.deadline ?? "9999"}|${b.addedOn ?? ""}`));
  const picked: SavedWord[] = [];
  const deferredIds: string[] = [];
  for (const word of fresh) {
    if (picked.length >= maxNew) break;
    const lookAlikes = words.get(word.id)?.confusableWith ?? [];
    const clash = lookAlikes.some((other) => {
      const partner = byId.get(other);
      return picked.some((item) => item.id === other) || (partner && partner.reps > 0 && partner.reps < 3);
    });
    if (clash) deferredIds.push(word.id);
    else picked.push(word);
  }

  // Interleave: meet a new word, check it two cards later, with reviews in between.
  const cards: SessionCard[] = [];
  const pending: { card: SessionCard; after: number }[] = [];
  let r = 0;
  let n = 0;
  while (r < reviews.length || n < picked.length || pending.length) {
    const readyAt = pending.findIndex((item) => item.after <= cards.length);
    if (readyAt !== -1) {
      cards.push(pending.splice(readyAt, 1)[0].card);
    } else if (n < picked.length && (cards.length % 2 === 0 || r >= reviews.length)) {
      const word = picked[n++];
      cards.push({ key: `${word.id}:meet`, wordId: word.id, mode: "meet" });
      pending.push({ card: { key: `${word.id}:check`, wordId: word.id, mode: "choice" }, after: cards.length + 2 });
    } else if (r < reviews.length) {
      const word = reviews[r++];
      cards.push({ key: `${word.id}:review`, wordId: word.id, mode: modeFor(word, words.get(word.id)) });
    } else {
      cards.push(pending.shift()!.card);
    }
  }

  // Once both look-alikes are known well, compare them once.
  for (const word of saved) {
    if (word.reps < 3) continue;
    const other = words.get(word.id)?.confusableWith?.find((id) => (byId.get(id)?.reps ?? 0) >= 3);
    if (other && !compared.includes(pairKey(word.id, other))) {
      cards.push({ key: `${pairKey(word.id, other)}:compare`, wordId: word.id, otherId: other, mode: "compare" });
      break;
    }
  }

  return { cards, newIds: picked.map((word) => word.id), reviewIds: reviews.map((word) => word.id), deferredIds };
}
