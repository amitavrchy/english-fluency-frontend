"use client";

import type { CefrLevel } from "@/lib/api/types";
import { cn } from "@/lib/utils";
import { CEFR_LEVELS } from "./levels";

export function LevelFilter({
  value,
  onChange,
}: {
  value: CefrLevel | undefined;
  onChange: (level: CefrLevel | undefined) => void;
}) {
  const options: (CefrLevel | undefined)[] = [undefined, ...CEFR_LEVELS];
  return (
    <div role="group" aria-label="Level" className="mb-6 flex flex-wrap gap-1.5">
      {options.map((level) => (
        <button
          key={level ?? "all"}
          type="button"
          aria-pressed={value === level}
          onClick={() => onChange(level)}
          className={cn(
            "min-h-9 rounded-full px-3.5 text-sm font-semibold",
            value === level ? "bg-ink text-paper" : "text-ink-soft shadow-[inset_0_0_0_1.5px_var(--mist)] hover:text-ink",
          )}
        >
          {level ?? "All levels"}
        </button>
      ))}
    </div>
  );
}
