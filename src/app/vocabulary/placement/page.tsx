"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useMemo, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { ErrorBlock, LoadingBlock } from "@/components/query-state";
import { getPlacementSet } from "@/lib/api/endpoints";
import type { PlacementSet } from "@/lib/api/types";
import { learner } from "@/lib/learner/store";
import { type PlacementResult, estimateVocabulary } from "@/lib/vocab/placement";
import { cn } from "@/lib/utils";

export default function PlacementPage() {
  const set = useQuery({ queryKey: ["placement"], queryFn: getPlacementSet });
  return (
    <div>
      <PageHeader
        title="How many words do you know?"
        description="Tick every word you know well enough to explain in Bangla. Some words are made up, so ticking those lowers your score. Only tick what you're sure of."
      />
      {set.isPending ? <LoadingBlock /> : null}
      {set.error ? <ErrorBlock error={set.error} /> : null}
      {set.data ? <PlacementTest set={set.data} /> : null}
    </div>
  );
}

function PlacementTest({ set }: { set: PlacementSet }) {
  // Mix real and made-up words in a fixed, interleaved order.
  const items = useMemo(() => {
    const real = set.bands.flatMap((band) => band.words);
    const mixed: string[] = [];
    let p = 0;
    real.forEach((word, i) => {
      mixed.push(word);
      if (i % 5 === 2 && p < set.pseudo.length) mixed.push(set.pseudo[p++]);
    });
    return [...mixed, ...set.pseudo.slice(p)];
  }, [set]);
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<PlacementResult | null>(null);

  if (result) return <Result result={result} onAgain={() => { setTicked(new Set()); setResult(null); }} />;

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const next = estimateVocabulary(set, ticked);
        learner.setPlacement(next.estimate, next.level);
        setResult(next);
      }}
    >
      <fieldset>
        <legend className="mb-3 font-semibold">{ticked.size} ticked of {items.length}</legend>
        <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {items.map((word) => {
            const on = ticked.has(word);
            return (
              <li key={word}>
                <label
                  className={cn(
                    "flex min-h-12 cursor-pointer items-center gap-3 rounded-control px-3 font-phrase text-lg transition-colors",
                    on ? "bg-ink text-paper" : "shadow-[inset_0_0_0_1.5px_var(--mist)] hover:shadow-[inset_0_0_0_1.5px_var(--ink-soft)]",
                  )}
                >
                  <input
                    type="checkbox"
                    checked={on}
                    onChange={() =>
                      setTicked((current) => {
                        const next = new Set(current);
                        if (next.has(word)) next.delete(word);
                        else next.add(word);
                        return next;
                      })
                    }
                    className="sr-only"
                  />
                  <span aria-hidden className={cn("grid size-5 place-items-center rounded-md text-xs", on ? "bg-marigold text-on-marigold" : "shadow-[inset_0_0_0_1.5px_var(--ink-soft)]")}>
                    {on ? "✓" : ""}
                  </span>
                  <span lang="en">{word}</span>
                </label>
              </li>
            );
          })}
        </ul>
      </fieldset>
      <button type="submit" className="btn btn-ink mt-6">See my estimate</button>
    </form>
  );
}

function Result({ result, onAgain }: { result: PlacementResult; onAgain: () => void }) {
  const max = Math.max(...result.bands.map((band) => band.to - band.from + 1));
  return (
    <section aria-live="polite">
      <p className="relative pt-4">
        <span aria-hidden className="absolute left-0 top-0 h-2 w-40 rounded-full bg-marigold" />
        <span className="text-[clamp(3.5rem,2.5rem+6vw,6rem)] font-extrabold leading-none" style={{ fontVariationSettings: '"wdth" 75' }}>
          {result.estimate.toLocaleString("en")}
        </span>
        <span className="ml-3 text-h2">words, about level {result.level}</span>
      </p>
      <p className="mt-3 max-w-[60ch] text-ink-soft">
        Out of the 5,000 most-used English words. Knowing the top 3,000 well lets you follow most everyday conversations.
      </p>
      {result.falseAlarmRate > 0 ? (
        <p className="mt-3 max-w-[60ch] rounded-control bg-marigold-wash px-4 py-3">
          You ticked {Math.round(result.falseAlarmRate * 100)}% of the made-up words, so the estimate was lowered to correct for guessing.
        </p>
      ) : null}
      <h2 className="mt-8 text-h3">By frequency band</h2>
      <ul className="mt-3 space-y-2">
        {result.bands.map((band) => {
          const size = band.to - band.from + 1;
          return (
            <li key={band.from} className="grid grid-cols-[7.5rem_1fr_4rem] items-center gap-3 text-sm">
              <span className="text-ink-soft">{band.from.toLocaleString("en")}–{band.to.toLocaleString("en")}</span>
              <span className="h-3 overflow-hidden rounded-full bg-mist" aria-hidden>
                <span className="block h-full rounded-full bg-leaf" style={{ width: `${(band.known / max) * 100}%` }} />
              </span>
              <span className="text-right tabular-nums">{Math.round((band.known / size) * 100)}%</span>
            </li>
          );
        })}
      </ul>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/vocabulary#browse" className="btn btn-ink">Browse {result.level} words</Link>
        <button type="button" onClick={onAgain} className="btn btn-quiet">Take it again</button>
      </div>
    </section>
  );
}
