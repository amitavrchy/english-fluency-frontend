"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/query-state";
import { PageHeader } from "@/components/page-header";
import { LevelFilter } from "@/features/level-filter";
import { listGrammarTopics } from "@/lib/api/endpoints";
import type { CefrLevel } from "@/lib/api/types";

export default function GrammarPage() {
  const [level, setLevel] = useState<CefrLevel | undefined>();
  const { data, error, isPending } = useQuery({
    queryKey: ["grammar-topics", level],
    queryFn: () => listGrammarTopics({ level }),
  });

  return (
    <div>
      <PageHeader title="Grammar" bn="গ্রামার" description="Short lessons in English and Bangla with exercises." />
      <LevelFilter value={level} onChange={setLevel} />
      {isPending ? <LoadingBlock /> : null}
      {error ? <ErrorBlock error={error} /> : null}
      {data && data.items.length === 0 ? <EmptyBlock>No grammar topics yet.</EmptyBlock> : null}
      <ul className="grid gap-3 sm:grid-cols-2">
        {data?.items.map((topic) => (
          <li key={topic.id} className="rounded-xl border border-border bg-card p-4">
            <span className="rounded bg-secondary px-2 text-xs text-secondary-foreground">{topic.level}</span>
            <h2 className="text-h3 mt-1">{topic.title}</h2>
            {topic.bnTitle ? <p className="text-sm text-muted-foreground">{topic.bnTitle}</p> : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
