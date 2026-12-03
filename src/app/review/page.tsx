"use client";

import { useQuery } from "@tanstack/react-query";
import { ErrorBlock, LoadingBlock } from "@/components/query-state";
import { LearnSession } from "@/features/learn/session";
import { listAllWords } from "@/lib/api/endpoints";
import { useHydrated } from "@/lib/learner/store";

export default function ReviewPage() {
  const hydrated = useHydrated();
  const words = useQuery({ queryKey: ["all-words"], queryFn: listAllWords });
  if (!hydrated || words.isPending) return <LoadingBlock />;
  if (words.error) return <ErrorBlock error={words.error} />;
  return <LearnSession words={words.data} />;
}
