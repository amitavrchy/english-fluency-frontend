"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/utils";

export interface LandingMission {
  id: string;
  title: string;
  bnTitle: string;
  locked: boolean;
  steps: number;
  /** CEFR level shown as a badge, when it can be determined. */
  level: string | null;
}

const PAGE_SIZE = 12;

/** Missions grid with Previous / Next and page numbers. Items arrive sorted hardest first. */
export function MissionsPager({ missions }: { missions: LandingMission[] }) {
  const [page, setPage] = useState(0);
  const [direction, setDirection] = useState<1 | -1>(1);
  const pages = Math.max(1, Math.ceil(missions.length / PAGE_SIZE));
  const start = page * PAGE_SIZE;
  const visible = missions.slice(start, start + PAGE_SIZE);

  const go = (next: number) => {
    const clamped = Math.min(pages - 1, Math.max(0, next));
    if (clamped === page) return;
    setDirection(clamped > page ? 1 : -1);
    setPage(clamped);
  };

  // Compact page list: first, last, current and its neighbours.
  const numbers: (number | "gap")[] = [];
  for (let i = 0; i < pages; i++) {
    if (i === 0 || i === pages - 1 || Math.abs(i - page) <= 1) numbers.push(i);
    else if (numbers[numbers.length - 1] !== "gap") numbers.push("gap");
  }

  return (
    <div className="mt-10">
      <ul
        key={page}
        aria-live="polite"
        className={cn(
          "grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 lg:grid-cols-4",
          direction === 1 ? "missions-page-next" : "missions-page-prev",
        )}
      >
        {visible.map((mission) => (
          <li key={mission.id}>
            <Link
              href="/missions"
              className="group flex h-full items-center justify-between gap-3 rounded-control bg-sheet px-4 py-3 shadow-[inset_0_0_0_1px_var(--mist)] transition-shadow hover:shadow-[inset_0_0_0_1.5px_var(--ink-soft)] motion-safe:active:scale-[0.98]"
            >
              <span className="min-w-0">
                <span className="block font-semibold leading-snug">{mission.bnTitle}</span>
                <span className="block text-sm text-ink-soft">{mission.title}</span>
              </span>
              <span className="flex shrink-0 items-center gap-1.5 text-xs font-semibold text-ink-soft">
                {mission.level ? (
                  <span
                    className={cn(
                      "rounded-full px-1.5 py-0.5 text-[0.68rem] font-bold",
                      mission.level === "C2" || mission.level === "C1"
                        ? "bg-marigold-wash text-ink"
                        : "bg-paper text-ink-soft shadow-[inset_0_0_0_1px_var(--mist)]",
                    )}
                  >
                    {mission.level}
                  </span>
                ) : null}
                <span>{mission.locked ? "Pro" : mission.steps + " steps"}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {pages > 1 ? (
        <nav aria-label="Mission pages" className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => go(page - 1)}
            disabled={page === 0}
            className="btn btn-quiet h-10 gap-1 px-3 text-sm disabled:cursor-not-allowed disabled:opacity-40 motion-safe:active:scale-95"
          >
            <ChevronLeft className="size-4" aria-hidden />
            Previous
          </button>
          <ol className="flex items-center gap-1">
            {numbers.map((n, i) =>
              n === "gap" ? (
                <li key={"gap-" + i} aria-hidden className="px-1 text-sm text-ink-soft">
                  …
                </li>
              ) : (
                <li key={n}>
                  <button
                    type="button"
                    onClick={() => go(n)}
                    aria-label={"Page " + (n + 1)}
                    aria-current={n === page ? "page" : undefined}
                    className={cn(
                      "grid size-10 place-items-center rounded-full text-sm font-semibold motion-safe:transition-[background-color,color,transform] motion-safe:duration-200 motion-safe:active:scale-90",
                      n === page ? "bg-ink text-paper" : "text-ink-soft hover:bg-mist/60 hover:text-ink",
                    )}
                  >
                    {n + 1}
                  </button>
                </li>
              ),
            )}
          </ol>
          <button
            type="button"
            onClick={() => go(page + 1)}
            disabled={page >= pages - 1}
            className="btn btn-quiet h-10 gap-1 px-3 text-sm disabled:cursor-not-allowed disabled:opacity-40 motion-safe:active:scale-95"
          >
            Next
            <ChevronRight className="size-4" aria-hidden />
          </button>
          <p className="sr-only" aria-live="polite">
            Page {page + 1} of {pages}
          </p>
        </nav>
      ) : null}
    </div>
  );
}
