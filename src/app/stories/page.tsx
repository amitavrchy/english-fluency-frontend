"use client";

import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { ErrorBlock, LoadingBlock } from "@/components/query-state";
import { listMissions, listStories } from "@/lib/api/endpoints";
import { toBanglaDigits } from "@/lib/learner/logic";
import { useLearner } from "@/lib/learner/store";
import { storyWordIds } from "@/lib/vocab/story";

export default function StoriesPage() {
  const state = useLearner();
  const stories = useQuery({ queryKey: ["stories"], queryFn: listStories });
  const missions = useQuery({ queryKey: ["missions"], queryFn: listMissions });
  const sorted = [...(stories.data ?? [])].sort(
    (a, b) => Number(b.missionId === state.mission?.id) - Number(a.missionId === state.mission?.id),
  );

  return (
    <div>
      <PageHeader
        title="গল্পে শব্দ"
        bn="Words in stories"
        description="Short Bangla stories from everyday life, with English words woven in. Read, tap a word when you're curious, then check yourself at the end."
      />
      {stories.isPending ? <LoadingBlock /> : null}
      {stories.error ? <ErrorBlock error={stories.error} /> : null}
      <ol className="space-y-4">
        {sorted.map((story) => {
          const progress = state.stories[story.id];
          const count = storyWordIds(story).length;
          const forMission = story.missionId === state.mission?.id;
          const missionTitle = missions.data?.find((mission) => mission.id === story.missionId)?.title;
          return (
            <li key={story.id}>
              <Link href={`/stories/${story.id}`} className="group block rounded-sheet p-1 focus-visible:outline-offset-4">
                <article className="sheet grid gap-4 p-5 transition-shadow group-hover:shadow-[inset_0_0_0_1.5px_var(--ink-soft)] sm:grid-cols-[1fr_auto] sm:items-end">
                  <div>
                    <p className="text-sm text-ink-soft">
                      {story.level}, {story.minutes} min, {count} words
                      {forMission ? <span className="ml-2 rounded-full bg-marigold-wash px-2 py-0.5 font-semibold text-ink">For your {missionTitle?.toLowerCase()}</span> : null}
                    </p>
                    <h2 className="mt-1 font-phrase text-[1.6rem] leading-tight">{story.bnTitle}</h2>
                    <p lang="en" className="text-ink-soft">{story.title}</p>
                    <p className="mt-2">{story.blurb}</p>
                  </div>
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
                </article>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
