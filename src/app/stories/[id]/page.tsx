"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ProUnlockCard } from "@/components/pro-gate";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/query-state";
import { getStory, listAllWords } from "@/lib/api/endpoints";
import type { Word } from "@/lib/api/types";
import { StoryReader } from "./story-reader";

export default function StoryPage() {
  const { id } = useParams<{ id: string }>();
  const story = useQuery({ queryKey: ["story", id], queryFn: () => getStory(id) });
  const words = useQuery({ queryKey: ["all-words"], queryFn: listAllWords });

  const mergedWords: Word[] | null = (() => {
    const storyWords = story.data?.storyWords ?? [];
    if (!words.data && storyWords.length === 0) return null;
    const map = new Map<string, Word>();
    for (const w of words.data ?? []) map.set(w.id, w);
    for (const w of storyWords) map.set(w.id, w);
    return Array.from(map.values());
  })();

  const isLocked = Boolean(story.data && (story.data.locked || !Array.isArray(story.data.paragraphs)));

  return (
    <div>
      <Link href="/stories" className="mb-6 inline-flex items-center gap-2 font-semibold text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden />
        All stories
      </Link>
      {story.isPending || (!story.data?.storyWords?.length && words.isPending) ? <LoadingBlock /> : null}
      {story.error ? <ErrorBlock error={story.error} /> : null}
      {!story.data?.storyWords?.length && words.error ? <ErrorBlock error={words.error} /> : null}
      {story.data === null ? (
        <EmptyBlock action={<Link href="/stories" className="btn btn-ink">See all stories</Link>}>This story isn’t available any more.</EmptyBlock>
      ) : null}
      {isLocked ? <ProUnlockCard title={story.data?.title} /> : null}
      {story.data && !isLocked && mergedWords ? <StoryReader key={story.data.id} story={story.data} words={mergedWords} /> : null}
    </div>
  );
}
