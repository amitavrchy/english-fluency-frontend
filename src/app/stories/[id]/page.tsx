"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/query-state";
import { getStory, listAllWords } from "@/lib/api/endpoints";
import { StoryReader } from "./story-reader";

export default function StoryPage() {
  const { id } = useParams<{ id: string }>();
  const story = useQuery({ queryKey: ["story", id], queryFn: () => getStory(id) });
  const words = useQuery({ queryKey: ["all-words"], queryFn: listAllWords });

  return (
    <div>
      <Link href="/stories" className="mb-6 inline-flex items-center gap-2 font-semibold text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden />
        All stories
      </Link>
      {story.isPending || words.isPending ? <LoadingBlock /> : null}
      {story.error ? <ErrorBlock error={story.error} /> : null}
      {words.error ? <ErrorBlock error={words.error} /> : null}
      {story.data === null ? (
        <EmptyBlock action={<Link href="/stories" className="btn btn-ink">See all stories</Link>}>This story isn’t available any more.</EmptyBlock>
      ) : null}
      {story.data && words.data ? <StoryReader key={story.data.id} story={story.data} words={words.data} /> : null}
    </div>
  );
}
