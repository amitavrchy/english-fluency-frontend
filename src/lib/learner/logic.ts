import type { Mission, MissionId, MissionStep } from "@/lib/api/types";

/** Local calendar date as YYYY-MM-DD. */
export function dayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function parseDay(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: string, days: number): string {
  const date = parseDay(key);
  date.setDate(date.getDate() + days);
  return dayKey(date);
}

/** Whole calendar days from `from` to `to` (negative when `to` is in the past). */
export function daysBetween(from: string, to: string): number {
  return Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 86_400_000);
}

export interface DayActivity {
  minutes: number;
  steps: number;
  reviews: number;
}

/** Consecutive active days ending today, or yesterday if today has no activity yet. */
export function currentStreak(activity: Record<string, DayActivity>, today: string): number {
  const active = (key: string) => {
    const day = activity[key];
    return !!day && (day.minutes > 0 || day.steps > 0 || day.reviews > 0);
  };
  let cursor = active(today) ? today : addDays(today, -1);
  let streak = 0;
  while (active(cursor)) {
    streak += 1;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export interface TodayPlan {
  steps: MissionStep[];
  minutes: number;
  /** True when every step is done and today's plan is a repeat run-through. */
  isRepeat: boolean;
}

/**
 * Spreads the remaining steps over the days left, then tops today up towards the daily goal
 * (1–3 steps a day). After every step is done, the plan becomes the mission's rehearsal on repeat.
 */
export function planForToday(
  mission: Mission,
  doneSteps: string[],
  daysLeft: number,
  goalMinutes = 0,
  doneToday: string[] = [],
): TodayPlan {
  const allSteps = mission.steps ?? [];
  const finishedToday = allSteps.filter((step) => doneToday.includes(step.id));
  const remaining = allSteps.filter((step) => !doneSteps.includes(step.id));
  if (remaining.length === 0 && finishedToday.length === 0) {
    const repeat = allSteps.filter((step) => step.kind === "rehearse").slice(-1);
    const steps = repeat.length ? repeat : allSteps.slice(-1);
    return { steps, minutes: sum(steps), isRepeat: true };
  }
  // Steps finished today stay on today's list, so ticking one off doesn't pull tomorrow's in.
  const pool = [...finishedToday, ...remaining];
  let count = Math.min(3, Math.max(1, Math.ceil(pool.length / Math.max(daysLeft, 1))));
  while (count < Math.min(3, pool.length) && sum(pool.slice(0, count)) < goalMinutes) count += 1;
  const steps = pool.slice(0, Math.max(count, finishedToday.length));
  return { steps, minutes: sum(steps), isRepeat: false };
}

const sum = (steps: MissionStep[]) => steps.reduce((total, step) => total + step.minutes, 0);

// --- Saved words: a small SM-2 style scheduler (rule-based, no AI). ---

export type Recall = "again" | "hard" | "good" | "easy";

export type WordSource = "list" | "mission" | "story" | "heard";

export interface SavedWord {
  id: string;
  lemma: string;
  bn: string;
  due: string;
  interval: number;
  ease: number;
  reps: number;
  addedOn?: string;
  source?: WordSource;
  /** Mission date: reviews are squeezed in before it. */
  deadline?: string;
  /** Saved from real life and not in the dictionary. */
  custom?: boolean;
  lapses?: number;
  /** Day the first graded review happened. */
  firstSeen?: string;
}

export function newSavedWord(
  id: string,
  lemma: string,
  bn: string,
  today: string,
  extra: Pick<SavedWord, "source" | "deadline" | "custom"> = {},
): SavedWord {
  return { id, lemma, bn, due: today, interval: 0, ease: 2.5, reps: 0, addedOn: today, lapses: 0, ...extra };
}

/** Plain SM-2 style step. */
function standardStep(word: SavedWord, recall: Recall, today: string): SavedWord {
  if (recall === "again") {
    return { ...word, reps: 0, interval: 0, ease: Math.max(1.3, word.ease - 0.2), due: today, lapses: (word.lapses ?? 0) + 1 };
  }
  const easeDelta = recall === "hard" ? -0.15 : recall === "easy" ? 0.15 : 0;
  const ease = Math.max(1.3, word.ease + easeDelta);
  let interval: number;
  if (word.reps === 0) interval = recall === "easy" ? 3 : 1;
  else if (word.reps === 1) interval = recall === "hard" ? 3 : 6;
  else interval = Math.round(word.interval * (recall === "hard" ? 1.2 : ease) * (recall === "easy" ? 1.3 : 1));
  return { ...word, ease, interval, reps: word.reps + 1, due: addDays(today, interval) };
}

/**
 * Deadline-aware spacing. The best gap between reviews grows with how long you need to remember
 * (Cepeda et al., 2008). Before a mission date, gaps are kept to about 40% of the days left and the
 * last review lands the day before the event. After the date, normal spacing takes over.
 */
export function reviewWord(word: SavedWord, recall: Recall, today: string): SavedWord {
  const next = standardStep(word, recall, today);
  if (recall === "again" || !word.deadline || word.deadline <= today) return next;
  const daysLeft = daysBetween(today, word.deadline);
  let interval = Math.min(next.interval, Math.max(1, Math.floor(daysLeft * 0.4)));
  if (addDays(today, interval) >= word.deadline) interval = Math.max(1, daysLeft - 1);
  return { ...next, interval, due: addDays(today, interval) };
}

/** How many reviews a new word still gets before the deadline, for display. */
export function reviewsBeforeDeadline(today: string, deadline: string): number {
  let word: SavedWord = newSavedWord("x", "x", "x", today, { deadline });
  let day = today;
  let count = 0;
  while (count < 12 && word.due < deadline) {
    day = word.due;
    word = reviewWord(word, "good", day);
    count += 1;
  }
  return count;
}

export const isDue = (word: SavedWord, today: string) => word.due <= today;

// --- Bangla numerals for display. ---

const bnDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
export const toBanglaDigits = (value: number | string) =>
  String(value).replace(/\d/g, (digit) => bnDigits[Number(digit)]);

export type { MissionId };
