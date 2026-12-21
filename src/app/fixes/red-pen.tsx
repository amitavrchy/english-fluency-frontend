"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ListenButton } from "@/components/listen-button";
import { PageHeader } from "@/components/page-header";
import { LockedBadge } from "@/components/pro-gate";
import { ErrorBlock, LoadingBlock } from "@/components/query-state";
import { useAuth } from "@/providers/auth-provider";
import { LevelFilter, byLevel, levelCounts, useLevel } from "@/features/level-filter";
import { listFixes } from "@/lib/api/endpoints";
import type { BanglishFix } from "@/lib/api/types";
import { learner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";

const categories: { id: BanglishFix["category"] | "all"; label: string }[] = [
  { id: "all", label: "All" },
  { id: "introductions", label: "Introductions" },
  { id: "office", label: "Office" },
  { id: "daily", label: "Daily life" },
  { id: "grammar", label: "Grammar" },
];

export function RedPen() {
  const router = useRouter();
  const params = useSearchParams();
  const category = (params.get("category") as BanglishFix["category"] | null) ?? "all";
  const [testMode, setTestMode] = useState(false);
  const [level] = useLevel();
  const fixes = useQuery({ queryKey: ["fixes"], queryFn: () => listFixes() });
  const inCategory = (fixes.data ?? []).filter((fix) => category === "all" || fix.category === category);
  const shown = byLevel(inCategory.map((fix) => ({ ...fix, level: fix.level ?? "B1" })), level);

  return (
    <div>
      <PageHeader
        title="Red pen"
        bn="লাল কলম"
        description="English that sounds right in Bangla but confuses native speakers. Each one is corrected, with the reason in Bangla."
      />

      <LevelFilter counts={levelCounts(inCategory.map((fix) => ({ level: fix.level ?? "B1" })))} />
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div role="group" aria-label="Topic" className="flex flex-wrap gap-1.5">
          {categories.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={category === item.id}
              onClick={() => router.replace(item.id === "all" ? "/fixes" : `/fixes?category=${item.id}`, { scroll: false })}
              className={cn(
                "min-h-9 rounded-full px-3.5 text-sm font-semibold",
                category === item.id ? "bg-ink text-paper" : "text-ink-soft shadow-[inset_0_0_0_1.5px_var(--mist)] hover:text-ink",
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-2 font-semibold">
          <input type="checkbox" checked={testMode} onChange={(event) => setTestMode(event.target.checked)} className="size-5 accent-[var(--redpen)]" />
          Test me
        </label>
      </div>

      {fixes.isPending ? <LoadingBlock /> : null}
      {fixes.error ? <ErrorBlock error={fixes.error} /> : null}
      {fixes.data && shown.length === 0 ? <p className="text-ink-soft">No fixes at this level in this topic yet. Try another level or topic.</p> : null}
      <ul className="space-y-4">
        {shown.map((fix) => (
          <FixItem key={`${fix.id}-${testMode}`} fix={fix} hidden={testMode} />
        ))}
      </ul>
    </div>
  );
}

function FixItem({ fix, hidden }: { fix: BanglishFix; hidden: boolean }) {
  const { openUpgradeModal } = useAuth();
  const [revealed, setRevealed] = useState(!hidden);
  if (fix.locked) {
    return (
      <li className="sheet flex flex-wrap items-center justify-between gap-4 p-5 opacity-90">
        <div>
          <p lang="en" className="text-phrase text-ink-soft">
            <span className="decoration-redpen decoration-[3px] [text-decoration-line:line-through] [text-decoration-skip-ink:none]">
              {fix.wrong}
            </span>
          </p>
          <p className="mt-1 text-sm text-ink-soft">Unlock the natural English fix &amp; Bangla explanation with Pro.</p>
        </div>
        <button type="button" onClick={() => openUpgradeModal(fix.wrong)} className="btn btn-marigold text-sm">
          <LockedBadge compact /> Unlock
        </button>
      </li>
    );
  }
  return (
    <li className="sheet p-5">
      <p lang="en" className="text-phrase text-ink-soft">
        <span className="decoration-redpen decoration-[3px] [text-decoration-line:line-through] [text-decoration-skip-ink:none]">
          {fix.wrong}
        </span>
      </p>
      {revealed ? (
        <>
          <div className="mt-2 flex items-start gap-3">
            <p lang="en" className="text-phrase flex-1 font-semibold">
              {fix.right}
            </p>
            <ListenButton text={fix.right} />
          </div>
          <p className="mt-2 max-w-[60ch] text-[0.98rem]">{fix.bnWhy}</p>
        </>
      ) : (
        <div className="mt-3">
          <p className="text-sm text-ink-soft">Say the correct version out loud, then check.</p>
          <button
            type="button"
            onClick={() => {
              setRevealed(true);
              learner.logMinutes(0.5);
            }}
            className="btn btn-quiet mt-2"
          >
            Show the correction
          </button>
        </div>
      )}
    </li>
  );
}
