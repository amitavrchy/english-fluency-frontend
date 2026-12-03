"use client";

import { useSyncExternalStore } from "react";
import type { CefrLevel, MissionId } from "@/lib/api/types";
import {
  type DayActivity,
  type Recall,
  type SavedWord,
  type WordSource,
  dayKey,
  newSavedWord,
  reviewWord,
} from "./logic";

/**
 * Learner state kept on this device until sign-in lands; the shape mirrors the backend's
 * LearnerProfile / DailyActivity / UserWordState so it can be uploaded on first login.
 */
export interface LearnerState {
  version: 1;
  name: string;
  mission: { id: MissionId; date: string } | null;
  doneSteps: string[];
  /** Day each step was completed, so today's plan stays stable. */
  doneOn: Record<string, string>;
  dailyGoalMinutes: number;
  activity: Record<string, DayActivity>;
  saved: Record<string, SavedWord>;
  rehearsals: Record<string, number>;
  placement: { estimate: number; level: string; date: string } | null;
  stories: Record<string, { finished: boolean; score?: number; total?: number }>;
  /** Look-alike pairs already compared. */
  compared: string[];
  /** Words used in the learner's own sentence, by day. */
  usedIt: Record<string, string>;
  /** Pro entitlement token for the AI coach. Issued by the backend after payment. */
  proToken: string | null;
  /** Level chosen in the A1–C2 filter; shared by every page. Null shows all levels. */
  levelFilter: CefrLevel | null;
  /** Grammar lessons checked, by slug. */
  grammar: Record<string, { score: number; total: number }>;
}

const KEY = "bolo.learner.v1";

export const initialState: LearnerState = {
  version: 1,
  name: "",
  mission: null,
  doneSteps: [],
  doneOn: {},
  dailyGoalMinutes: 10,
  activity: {},
  saved: {},
  rehearsals: {},
  placement: null,
  stories: {},
  compared: [],
  usedIt: {},
  proToken: null,
  levelFilter: null,
  grammar: {},
};

let state: LearnerState = initialState;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = { ...initialState, ...(JSON.parse(raw) as Partial<LearnerState>) };
  } catch {
    // Private mode or blocked storage: run in memory.
  }
}

function update(change: (current: LearnerState) => LearnerState) {
  load();
  state = change(state);
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Ignore: state still lives in memory for this session.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    loaded = false;
    load();
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  load();
  return state;
}

/** Server render and first hydration pass see the empty state. */
export function useLearner(): LearnerState {
  return useSyncExternalStore(subscribe, getSnapshot, () => initialState);
}

/** True after hydration, so pages can avoid flashing the "no mission" state. */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function bump(current: LearnerState, patch: Partial<DayActivity>): LearnerState {
  const today = dayKey();
  const day = current.activity[today] ?? { minutes: 0, steps: 0, reviews: 0 };
  return {
    ...current,
    activity: {
      ...current.activity,
      [today]: {
        minutes: day.minutes + (patch.minutes ?? 0),
        steps: day.steps + (patch.steps ?? 0),
        reviews: day.reviews + (patch.reviews ?? 0),
      },
    },
  };
}

export const learner = {
  setMission(id: MissionId, date: string) {
    update((current) => ({
      ...current,
      mission: { id, date },
      doneSteps: current.mission?.id === id ? current.doneSteps : [],
      doneOn: current.mission?.id === id ? current.doneOn : {},
    }));
  },
  clearMission() {
    update((current) => ({ ...current, mission: null, doneSteps: [], doneOn: {} }));
  },
  setName(name: string) {
    update((current) => ({ ...current, name: name.trim().slice(0, 40) }));
  },
  setGoal(minutes: number) {
    update((current) => ({ ...current, dailyGoalMinutes: minutes }));
  },
  completeStep(stepId: string, minutes: number) {
    update((current) =>
      bump(
        current.doneSteps.includes(stepId)
          ? current
          : { ...current, doneSteps: [...current.doneSteps, stepId], doneOn: { ...current.doneOn, [stepId]: dayKey() } },
        { steps: 1, minutes },
      ),
    );
  },
  logMinutes(minutes: number) {
    if (minutes <= 0) return;
    update((current) => bump(current, { minutes }));
  },
  finishRehearsal(id: string, minutes: number) {
    update((current) =>
      bump({ ...current, rehearsals: { ...current.rehearsals, [id]: (current.rehearsals[id] ?? 0) + 1 } }, { minutes }),
    );
  },
  toggleSaved(id: string, lemma: string, bn: string, source: WordSource = "list") {
    update((current) => {
      const saved = { ...current.saved };
      if (saved[id]) delete saved[id];
      else saved[id] = newSavedWord(id, lemma, bn, dayKey(), { source });
      return { ...current, saved };
    });
  },
  /** Saves several words at once; words already saved keep their progress (a deadline can be added). */
  saveMany(entries: { id: string; lemma: string; bn: string }[], source: WordSource, deadline?: string) {
    update((current) => {
      const saved = { ...current.saved };
      for (const entry of entries) {
        const existing = saved[entry.id];
        saved[entry.id] = existing
          ? { ...existing, deadline: deadline ?? existing.deadline }
          : newSavedWord(entry.id, entry.lemma, entry.bn, dayKey(), { source, deadline });
      }
      return { ...current, saved };
    });
  },
  /** A word heard in real life that may not be in the dictionary. */
  saveHeard(lemma: string, bn: string) {
    const clean = lemma.trim().toLowerCase();
    const id = `c-${clean.replace(/[^a-z'-]+/g, "-")}`;
    update((current) =>
      current.saved[id]
        ? current
        : { ...current, saved: { ...current.saved, [id]: newSavedWord(id, clean, bn.trim(), dayKey(), { source: "heard", custom: true }) } },
    );
    return id;
  },
  review(id: string, recall: Recall) {
    update((current) => {
      const word = current.saved[id];
      if (!word) return current;
      const today = dayKey();
      const next = { ...reviewWord(word, recall, today), firstSeen: word.firstSeen ?? today };
      return bump({ ...current, saved: { ...current.saved, [id]: next } }, { reviews: 1 });
    });
  },
  markCompared(key: string) {
    update((current) => (current.compared.includes(key) ? current : { ...current, compared: [...current.compared, key] }));
  },
  markUsed(id: string) {
    update((current) => bump({ ...current, usedIt: { ...current.usedIt, [id]: dayKey() } }, { minutes: 1 }));
  },
  setPlacement(estimate: number, level: string) {
    update((current) => ({ ...current, placement: { estimate, level, date: dayKey() } }));
  },
  finishStory(id: string, score: number, total: number, minutes: number) {
    update((current) =>
      bump({ ...current, stories: { ...current.stories, [id]: { finished: true, score, total } } }, { minutes }),
    );
  },
  logSessionMinutes(minutes: number) {
    if (minutes > 0) update((current) => bump(current, { minutes }));
  },
  finishGrammar(slug: string, score: number, total: number) {
    update((current) => bump({ ...current, grammar: { ...current.grammar, [slug]: { score, total } } }, { steps: 1, minutes: 3 }));
  },
  setLevelFilter(level: CefrLevel | null) {
    update((current) => ({ ...current, levelFilter: level }));
  },
  setProToken(token: string | null) {
    update((current) => ({ ...current, proToken: token?.trim() || null }));
  },
  reset() {
    update(() => initialState);
  },
};
