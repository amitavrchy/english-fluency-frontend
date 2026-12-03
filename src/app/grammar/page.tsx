"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { PageHeader } from "@/components/page-header";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/query-state";
import { CEFR_LEVELS } from "@/features/levels";
import { LevelFilter } from "@/features/level-filter";
import { listGrammarTopics } from "@/lib/api/endpoints";
import type { CefrLevel } from "@/lib/api/types";

export default function GrammarPage() {
  const [level, setLevel] = useState<CefrLevel | undefined>();
  const { data, error, isPending } = useQuery({
    queryKey: ["grammar-topics", level],
    queryFn: () => listGrammarTopics({ level }),
  });
  const groups = CEFR_LEVELS.map((cefr) => ({ cefr, topics: (data?.items ?? []).filter((topic) => topic.level === cefr) })).filter(
    (group) => group.topics.length > 0,
  );

  return (
    <div>
      <PageHeader
        title="Grammar"
        bn="গ্রামার"
        description="Only the grammar that changes how you speak, explained by comparing it with Bangla."
      />
      <LevelFilter value={level} onChange={setLevel} />
      {isPending ? <LoadingBlock /> : null}
      {error ? <ErrorBlock error={error} /> : null}
      {data && data.items.length === 0 ? <EmptyBlock>No topics at this level yet. Try another level.</EmptyBlock> : null}
      <div className="space-y-10">
        {groups.map((group) => (
          <section key={group.cefr} aria-labelledby={`level-${group.cefr}`}>
            <h2 id={`level-${group.cefr}`} className="text-h3 text-ink-soft">
              Level {group.cefr}
            </h2>
            <ul className="mt-2 divide-y divide-mist border-y border-mist">
              {group.topics.map((topic) => (
                <li key={topic.id} className="py-4">
                  <p lang="en" className="text-h3">{topic.title}</p>
                  {topic.bnTitle ? <p className="text-ink-soft">{topic.bnTitle}</p> : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
