"use client";

import { useQuery } from "@tanstack/react-query";
import { Check } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { LockedBadge } from "@/components/pro-gate";
import { useAuth } from "@/providers/auth-provider";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/query-state";
import { CEFR_LEVELS } from "@/features/levels";
import { LevelFilter, useLevel } from "@/features/level-filter";
import { listGrammarTopics } from "@/lib/api/endpoints";
import { useLearner } from "@/lib/learner/store";

export default function GrammarPage() {
  const [level] = useLevel();
  const { openUpgradeModal } = useAuth();
  const state = useLearner();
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
        description="Full lessons from A1 to C2: the rule explained against Bangla, real examples, the mistakes Bangla speakers make, and a short check."
      />
      <LevelFilter />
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
                <li key={topic.id}>
                  <Link href={topic.locked ? "/pricing" : `/grammar/${topic.slug}`} onClick={(e) => { if (topic.locked) { e.preventDefault(); openUpgradeModal(topic.title); } }} className="-mx-3 flex items-center gap-4 rounded-control px-3 py-4 hover:bg-mist/40">
                    <span className="min-w-0 flex-1">
                      <span lang="en" className="block text-h3">{topic.title}</span>
                      {topic.bnTitle ? <span className="block text-ink-soft">{topic.bnTitle}</span> : null}
                    </span>
                    {topic.locked ? <LockedBadge /> : <span className="shrink-0 text-sm font-semibold">
                      {state.grammar[topic.slug] ? (
                        <span className="inline-flex items-center gap-1 text-leaf">
                          <Check className="size-4" aria-hidden />
                          {state.grammar[topic.slug].score}/{state.grammar[topic.slug].total}
                        </span>
                      ) : (
                        <span className="text-ink-soft">Lesson</span>
                      )}
                    </span>}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
