"use client";

import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { LockedBadge } from "@/components/pro-gate";
import { useAuth } from "@/providers/auth-provider";
import { ErrorBlock, LoadingBlock } from "@/components/query-state";
import { LevelFilter, byLevel, levelCounts, useLevel } from "@/features/level-filter";
import { listMissions, listStories, listStorySeries } from "@/lib/api/endpoints";
import type { Story, StorySeries } from "@/lib/api/types";
import { toBanglaDigits } from "@/lib/learner/logic";
import { type LearnerState, useLearner } from "@/lib/learner/store";
import { storyWordIds } from "@/lib/vocab/story";
import { cn } from "@/lib/utils";

export default function StoriesPage() {
  const state = useLearner();
  const { openUpgradeModal } = useAuth();
  const [level] = useLevel();
  const stories = useQuery({ queryKey: ["stories"], queryFn: () => listStories() });
  const series = useQuery({ queryKey: ["story-series"], queryFn: () => listStorySeries() });
  const missions = useQuery({ queryKey: ["missions"], queryFn: listMissions });

  const all = stories.data ?? [];
  const byId = new Map(all.map((story) => [story.id, story]));
  const everyday = byLevel(
    all.filter((story) => !story.series),
    level,
  ).sort((a, b) => Number(b.missionId === state.mission?.id) - Number(a.missionId === state.mission?.id));
  const shelves = byLevel(series.data ?? [], level);

  // Library words met so far: every word in a finished library chapter.
  const libraryStories = all.filter((story) => story.series);
  const libraryWords = new Set(libraryStories.flatMap((story) => storyWordIds(story)));
  const metWords = new Set(libraryStories.filter((story) => state.stories[story.id]?.finished).flatMap((story) => storyWordIds(story)));

  return (
    <div>
      <PageHeader
        title="গল্পে শব্দ"
        bn="Words in stories"
        description="Bangla stories with English words woven in. Tap a word to see its meaning, then check yourself at the end. Choose your level below; the story library goes up to C2."
      />
      {libraryWords.size ? (
        <div className="sheet mb-6 p-5">
          <p className="text-sm text-ink-soft">Story library progress</p>
          <p className="mt-1 text-h3">
            {toBanglaDigits(metWords.size)} / {toBanglaDigits(libraryWords.size)} words met
          </p>
          <span className="mt-3 block h-2 overflow-hidden rounded-full bg-mist" aria-hidden>
            <span className="block h-full rounded-full bg-leaf" style={{ width: `${(metWords.size / libraryWords.size) * 100}%` }} />
          </span>
          <p className="mt-2 text-sm text-ink-soft">
            {series.data?.length ?? 0} series, {libraryStories.length} chapters. Finish a chapter to count its words.
          </p>
        </div>
      ) : null}

      <LevelFilter counts={levelCounts(all)} />
      {stories.isPending ? <LoadingBlock /> : null}
      {stories.error ? <ErrorBlock error={stories.error} /> : null}
      {series.error ? <ErrorBlock error={series.error} /> : null}

      {shelves.length ? (
        <section aria-labelledby="library" className="mb-12">
          <h2 id="library" className="text-h2">Story library</h2>
          <p className="mb-4 text-ink-soft">Series of ten chapters with the same characters. Read them in order; every chapter brings new words.</p>
          <ol className="space-y-5">
            {shelves.map((item) => (
              <SeriesShelf key={item.id} series={item} stories={(item.storyIds ?? []).map((id) => byId.get(id)).filter((s): s is Story => !!s)} state={state} onLocked={openUpgradeModal} />
            ))}
          </ol>
        </section>
      ) : null}

      {everyday.length ? (
        <section aria-labelledby="everyday">
          <h2 id="everyday" className="text-h2">Everyday stories</h2>
          <p className="mb-4 text-ink-soft">Short single stories for your mission.</p>
          <ol className="space-y-4">
            {everyday.map((story) => {
              const progress = state.stories[story.id];
              const forMission = story.missionId === state.mission?.id;
              const missionTitle = missions.data?.find((mission) => mission.id === story.missionId)?.title;
              return (
                <li key={story.id}>
                  <Link href={story.locked ? "/pricing" : `/stories/${story.id}`} onClick={(e) => { if (story.locked) { e.preventDefault(); openUpgradeModal(story.title); } }} className="group block rounded-sheet p-1 focus-visible:outline-offset-4">
                    <article className="sheet grid gap-4 p-5 transition-shadow group-hover:shadow-[inset_0_0_0_1.5px_var(--ink-soft)] sm:grid-cols-[1fr_auto] sm:items-end">
                      <div>
                        <p className="text-sm text-ink-soft">
                          {story.level}, {story.minutes} min, {storyWordIds(story).length} words
                          {forMission ? (
                            <span className="ml-2 rounded-full bg-marigold-wash px-2 py-0.5 font-semibold text-ink">For your {missionTitle?.toLowerCase()}</span>
                          ) : null}
                        </p>
                        <h3 className="mt-1 font-phrase text-[1.6rem] leading-tight">{story.bnTitle}</h3>
                        <p lang="en" className="text-ink-soft">{story.title}</p>
                        <p className="mt-2">{story.blurb}</p>
                      </div>
                      {story.locked ? <LockedBadge /> : <Status progress={progress} />}
                    </article>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ) : null}

      {stories.data && !shelves.length && !everyday.length ? (
        <p className="text-ink-soft">No stories at this level yet. Most of the library is B2, C1 and C2; try one of those.</p>
      ) : null}
    </div>
  );
}

function Status({ progress }: { progress?: LearnerState["stories"][string] }) {
  return (
    <p className="text-sm font-semibold">
      {progress?.finished ? (
        <span className="inline-flex items-center gap-1.5 text-leaf">
          <Check className="size-4" aria-hidden />
          {toBanglaDigits(progress.score ?? 0)}/{toBanglaDigits(progress.total ?? 0)} সঠিক
        </span>
      ) : (
        "Read"
      )}
    </p>
  );
}

function SeriesShelf({ series, stories, state, onLocked }: { series: StorySeries; stories: Story[]; state: LearnerState; onLocked: (title?: string) => void }) {
  const finished = stories.filter((story) => state.stories[story.id]?.finished).length;
  const next = stories.find((story) => !state.stories[story.id]?.finished) ?? stories[0];
  return (
    <li className="sheet p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm text-ink-soft">
            {series.level}, {series.theme}, {series.wordCount} new words
          </p>
          <h3 className="mt-1 font-phrase text-[1.7rem] leading-tight">{series.bnTitle}</h3>
          <p lang="en" className="text-ink-soft">{series.title}</p>
          <p className="mt-2 max-w-[60ch]">{series.blurb}</p>
        </div>
        {series.locked ? (
          <button type="button" onClick={() => onLocked(series.title)} className="btn btn-marigold shrink-0"><LockedBadge compact /> Unlock</button>
        ) : next ? (
          <Link href={next.locked ? "/pricing" : `/stories/${next.id}`} onClick={(e) => { if (next.locked) { e.preventDefault(); onLocked(next.title); } }} className="btn btn-ink shrink-0">
            {finished === 0 ? "Start chapter 1" : finished === stories.length ? "Read again" : `Continue: chapter ${next.series?.chapter}`}
          </Link>
        ) : null}
      </div>
      <p className="mt-4 text-sm font-semibold">
        {toBanglaDigits(finished)}/{toBanglaDigits(stories.length)} chapters done
      </p>
      <ol className="mt-2 grid gap-x-6 sm:grid-cols-2">
        {stories.map((story) => {
          const done = state.stories[story.id]?.finished;
          return (
            <li key={story.id}>
              <Link href={story.locked ? "/pricing" : `/stories/${story.id}`} onClick={(e) => { if (story.locked) { e.preventDefault(); onLocked(story.title); } }} className="flex items-baseline gap-3 rounded-control py-1.5 hover:bg-mist/40">
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-full text-xs font-bold",
                    done ? "bg-leaf text-paper" : "bg-mist text-ink",
                  )}
                >
                  {done ? <Check className="size-3.5" aria-label="Finished" /> : story.series?.chapter}
                </span>
                <span className="min-w-0">
                  <span className="font-semibold">{story.bnTitle}</span>
                  <span lang="en" className="ml-2 text-sm text-ink-soft">{story.title}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </li>
  );
}
