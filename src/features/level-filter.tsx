"use client";

import type { CefrLevel } from "@/lib/api/types";
import { learner, useLearner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";
import { CEFR_LEVELS } from "./levels";

/** The learner's chosen level, shared by every page so it is picked once. */
export function useLevel(): [CefrLevel | undefined, (level: CefrLevel | undefined) => void] {
  const state = useLearner();
  return [state.levelFilter ?? undefined, (level) => learner.setLevelFilter(level ?? null)];
}

/** Keeps items at the chosen level; everything when no level is chosen. */
export function byLevel<T extends { level: CefrLevel }>(items: T[], level: CefrLevel | undefined): T[] {
  return level ? items.filter((item) => item.level === level) : items;
}

/**
 * A1–C2 filter. Without `value`/`onChange` it reads and writes the shared level choice.
 * `counts` shows how many items each level has on this page.
 */
export function LevelFilter({
  value,
  onChange,
  counts,
}: {
  value?: CefrLevel | undefined;
  onChange?: (level: CefrLevel | undefined) => void;
  counts?: Partial<Record<CefrLevel, number>>;
}) {
  const [shared, setShared] = useLevel();
  const controlled = onChange !== undefined;
  const current = controlled ? value : shared;
  const set = controlled ? onChange : setShared;
  const options: (CefrLevel | undefined)[] = [undefined, ...CEFR_LEVELS];
  return (
    <div role="group" aria-label="Level" className="mb-6 flex flex-wrap gap-1.5">
      {options.map((level) => {
        const count = level && counts ? (counts[level] ?? 0) : undefined;
        return (
          <button
            key={level ?? "all"}
            type="button"
            aria-pressed={current === level}
            onClick={() => set(level)}
            className={cn(
              "min-h-9 rounded-full px-3.5 text-sm font-semibold",
              current === level ? "bg-ink text-paper" : "text-ink-soft shadow-[inset_0_0_0_1.5px_var(--mist)] hover:text-ink",
              count === 0 && current !== level && "opacity-45",
            )}
          >
            {level ?? "All levels"}
            {count !== undefined ? <span className="ml-1 font-normal tabular-nums opacity-75">{count}</span> : null}
          </button>
        );
      })}
    </div>
  );
}

/** Per-level counts for the filter chips. */
export function levelCounts(items: { level: CefrLevel }[]): Partial<Record<CefrLevel, number>> {
  const counts: Partial<Record<CefrLevel, number>> = {};
  for (const item of items) counts[item.level] = (counts[item.level] ?? 0) + 1;
  return counts;
}
