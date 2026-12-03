"use client";

import { useQuery } from "@tanstack/react-query";
import { Volume2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { ErrorBlock, LoadingBlock } from "@/components/query-state";
import { LevelFilter, byLevel, levelCounts, useLevel } from "@/features/level-filter";
import { listSoundPairs } from "@/lib/api/endpoints";
import type { SoundPair } from "@/lib/api/types";
import { speak } from "@/lib/audio/speak";
import { learner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";

export default function SoundsPage() {
  const [level] = useLevel();
  const pairs = useQuery({ queryKey: ["sound-pairs"], queryFn: () => listSoundPairs() });
  const leveled = (pairs.data ?? []).map((pair) => ({ ...pair, level: pair.level ?? "B1" }));
  const shown = byLevel(leveled, level);
  return (
    <div>
      <PageHeader
        title="Sound pairs"
        bn="শব্দজোড়া"
        description="You’ll hear one word of a pair. Pick which one it was. Earphones help. Once your ear hears the difference, your mouth follows."
      />
      {pairs.isPending ? <LoadingBlock /> : null}
      {pairs.error ? <ErrorBlock error={pairs.error} /> : null}
      <LevelFilter counts={levelCounts(leveled)} />
      {pairs.data && shown.length === 0 ? <p className="text-ink-soft">No sound pairs at this level. Sound pairs are for A2 and B1; choose one of those or “All levels”.</p> : null}
      {shown.length ? <Drill key={level ?? "all"} pairs={shown} /> : null}
    </div>
  );
}

function Drill({ pairs }: { pairs: SoundPair[] }) {
  const contrasts = useMemo(() => [...new Set(pairs.map((pair) => pair.contrast))], [pairs]);
  const [contrast, setContrast] = useState(contrasts[0]);
  const pool = pairs.filter((pair) => pair.contrast === contrast);
  const [round, setRound] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });

  const pair = pool[round % pool.length];
  // Alternate which word is played, in a pattern that isn't obvious.
  const target = [0, 1, 1, 0, 1, 0, 0, 1][round % 8] === 0 ? pair.a : pair.b;

  const play = () => speak(target, { rate: 0.85 });

  return (
    <div>
      <div role="group" aria-label="Sound" className="mb-6 flex flex-wrap gap-1.5">
        {contrasts.map((item) => (
          <button
            key={item}
            type="button"
            aria-pressed={contrast === item}
            onClick={() => {
              setContrast(item);
              setRound(0);
              setPicked(null);
              setScore({ right: 0, total: 0 });
            }}
            className={cn(
              "min-h-9 rounded-full px-3.5 text-sm font-semibold",
              contrast === item ? "bg-ink text-paper" : "text-ink-soft shadow-[inset_0_0_0_1.5px_var(--mist)] hover:text-ink",
            )}
          >
            {item}
          </button>
        ))}
      </div>

      <section className="sheet p-6 sm:p-8" aria-live="polite">
        <p className="text-sm font-semibold text-ink-soft">
          {score.total > 0 ? `${score.right} of ${score.total} right` : "Press play, then choose"}
        </p>
        <button
          type="button"
          onClick={play}
          className="mt-4 grid size-20 place-items-center rounded-full bg-marigold text-on-marigold"
          aria-label="Play the word"
        >
          <Volume2 className="size-8" aria-hidden />
        </button>
        <div className="mt-6 grid grid-cols-2 gap-3">
          {[pair.a, pair.b].map((option) => (
            <button
              key={option}
              type="button"
              disabled={!!picked}
              onClick={() => {
                setPicked(option);
                const right = option === target;
                setScore((value) => ({ right: value.right + (right ? 1 : 0), total: value.total + 1 }));
                learner.logMinutes(0.25);
              }}
              className={cn(
                "min-h-20 rounded-control font-phrase text-3xl transition-colors",
                !picked && "shadow-[inset_0_0_0_1.5px_var(--mist)] hover:shadow-[inset_0_0_0_1.5px_var(--ink)]",
                picked && option === target && "bg-leaf-wash text-leaf shadow-[inset_0_0_0_2px_var(--leaf)]",
                picked && option === picked && option !== target && "bg-redpen-wash text-redpen",
                picked && option !== picked && option !== target && "opacity-50",
              )}
              lang="en"
            >
              {option}
            </button>
          ))}
        </div>
        {picked ? (
          <div className="mt-5">
            <p className={cn("font-semibold", picked === target ? "text-leaf" : "text-redpen")}>
              {picked === target ? "Right." : `It was “${target}”.`}
            </p>
            <p className="mt-1">{pair.bnTip}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <button type="button" onClick={() => speak(pair.a, { rate: 0.85 })} className="btn btn-quiet" lang="en">Hear “{pair.a}”</button>
              <button type="button" onClick={() => speak(pair.b, { rate: 0.85 })} className="btn btn-quiet" lang="en">Hear “{pair.b}”</button>
              <button
                type="button"
                onClick={() => {
                  setPicked(null);
                  setRound((value) => value + 1);
                }}
                className="btn btn-ink"
                autoFocus
              >
                Next pair
              </button>
            </div>
            <p className="mt-3 text-sm text-ink-soft">Now say both words yourself, slowly, feeling the difference.</p>
          </div>
        ) : null}
      </section>
    </div>
  );
}
