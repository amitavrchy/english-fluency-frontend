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
    <div role="group" aria-label="CEFR level" className="mb-4 flex flex-wrap gap-2">
      {options.map((level) => (
        <button
          key={level ?? "all"}
          type="button"
          aria-pressed={value === level}
          onClick={() => onChange(level)}
          className={cn(
            "rounded-full border px-3 py-1 text-sm",
            value === level
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-card hover:bg-muted",
          )}
        >
          {level ?? "All"}
        </button>
      ))}
    </div>
  );
}
