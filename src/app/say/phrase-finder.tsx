"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Search, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useState } from "react";
import { ListenButton } from "@/components/listen-button";
import { LockedBadge } from "@/components/pro-gate";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/query-state";
import { useAuth } from "@/providers/auth-provider";
import { LevelFilter, byLevel, levelCounts, useLevel } from "@/features/level-filter";
import { listMissions, searchPhrases } from "@/lib/api/endpoints";
import type { MissionId, Phrase, Register } from "@/lib/api/types";
import { learner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";

const registers: { id: Register; label: string; bn: string }[] = [
  { id: "casual", label: "Casual", bn: "বন্ধুদের সাথে" },
  { id: "polite", label: "Polite", bn: "অপরিচিত বা সহকর্মী" },
  { id: "formal", label: "Formal", bn: "ইন্টারভিউ, অফিসার, বস" },
];

const suggestions = ["দেরি হবে", "bujhini", "salary", "কোথায়", "chuti"];

export function PhraseFinder() {
  const router = useRouter();
  const params = useSearchParams();
  const mission = (params.get("mission") as MissionId | null) ?? undefined;
  const [q, setQ] = useState("");
  const query = useDeferredValue(q);
  const missions = useQuery({ queryKey: ["missions"], queryFn: listMissions });
  const phrases = useQuery({
    queryKey: ["phrases", query, mission],
    queryFn: () => searchPhrases({ q: query, mission }),
    placeholderData: keepPreviousData,
  });
  const missionTitle = missions.data?.find((item) => item.id === mission)?.title;
  const [level] = useLevel();
  const leveled = (phrases.data ?? []).map((phrase) => ({ ...phrase, level: phrase.level ?? "B1" }));
  const shown = byLevel(leveled, level);

  return (
    <div>
      <header className="mb-6">
        <h1 className="matra text-h1">
          What do you want to say?
          <span className="mt-1 block text-[0.7em] font-medium text-ink-soft">কী বলতে চান?</span>
        </h1>
      </header>

      <div className="sticky top-14 z-10 -mx-4 bg-paper px-4 pb-3 pt-1 lg:top-0 lg:mx-0 lg:px-0 lg:pt-4">
        <label className="flex min-h-14 items-center gap-3 rounded-sheet bg-sheet px-4 shadow-[inset_0_0_0_2px_var(--ink)]">
          <Search className="size-5 shrink-0 text-ink-soft" aria-hidden />
          <span className="sr-only">Type in Bangla, Banglish or English</span>
          <input
            type="search"
            value={q}
            onChange={(event) => setQ(event.target.value)}
            placeholder="বাংলায় লিখুন, বা “deri hobe”"
            autoComplete="off"
            className="h-full min-w-0 flex-1 bg-transparent text-lg outline-none placeholder:text-ink-soft/70"
          />
          {q ? (
            <button type="button" onClick={() => setQ("")} aria-label="Clear search" className="text-ink-soft hover:text-ink">
              <X className="size-5" aria-hidden />
            </button>
          ) : null}
        </label>
        {!q ? (
          <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink-soft">
            Try
            {suggestions.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setQ(suggestion)}
                className="rounded-full px-3 py-1 font-semibold text-ink shadow-[inset_0_0_0_1.5px_var(--mist)] hover:shadow-[inset_0_0_0_1.5px_var(--ink-soft)]"
              >
                {suggestion}
              </button>
            ))}
          </p>
        ) : null}
        {mission ? (
          <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-marigold-wash py-1 pl-3 pr-1 text-sm font-semibold">
            Phrases for your {missionTitle?.toLowerCase() ?? "mission"}
            <button
              type="button"
              onClick={() => router.replace("/say")}
              className="grid size-6 place-items-center rounded-full hover:bg-marigold/30"
              aria-label="Show phrases for every situation"
            >
              <X className="size-3.5" aria-hidden />
            </button>
          </p>
        ) : null}
      </div>

      <div className="mt-4">
        <LevelFilter counts={levelCounts(leveled)} />
        {phrases.isPending ? <LoadingBlock /> : null}
        {phrases.error ? <ErrorBlock error={phrases.error} /> : null}
        {phrases.data && shown.length === 0 ? (
          <EmptyBlock>
            No phrase matches “{q}” at this level yet. Try “All levels”, a shorter word, or write it in Banglish, like “somoy” or “kobe”.
          </EmptyBlock>
        ) : null}
        <ul className="space-y-5">
          {shown.map((phrase) => <PhraseItem key={phrase.id} phrase={phrase} />)}
        </ul>
      </div>
    </div>
  );
}

function PhraseItem({ phrase }: { phrase: Phrase }) {
  const { openUpgradeModal } = useAuth();
  const variants = phrase.variants ?? [];
  const [register, setRegister] = useState<Register>(
    variants.some((variant) => variant.register === "polite") ? "polite" : (variants[0]?.register ?? "polite"),
  );
  const [said, setSaid] = useState(false);
  if (phrase.locked || variants.length === 0) {
    return (
      <li className="sheet flex flex-wrap items-center justify-between gap-4 p-5 opacity-90">
        <div>
          <p className="text-sm text-ink-soft">{phrase.level ? `${phrase.level}, ` : ""}{phrase.situation}</p>
          <p className="text-h3 font-semibold">{phrase.bn}</p>
          <p className="mt-1 text-sm text-ink-soft">Unlock full casual, polite &amp; formal English versions with Pro.</p>
        </div>
        <button type="button" onClick={() => openUpgradeModal(phrase.bn || phrase.situation)} className="btn btn-marigold text-sm">
          <LockedBadge compact /> Unlock
        </button>
      </li>
    );
  }
  const variant = variants.find((item) => item.register === register) ?? variants[0];


  return (
    <li className="sheet p-5">
      <p className="text-sm text-ink-soft">
        {phrase.level ? `${phrase.level}, ` : ""}
        {phrase.situation}
      </p>
      <p className="text-h3 font-semibold">{phrase.bn}</p>

      <div role="radiogroup" aria-label="How formal?" className="mt-3 flex gap-1 rounded-full bg-paper p-1">
        {registers
          .filter((item) => phrase.variants.some((v) => v.register === item.id))
          .map((item) => (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={register === item.id}
              onClick={() => setRegister(item.id)}
              title={item.bn}
              className={cn(
                "flex-1 rounded-full px-3 py-1.5 text-sm font-semibold",
                register === item.id ? "bg-ink text-paper" : "text-ink-soft hover:text-ink",
              )}
            >
              {item.label}
            </button>
          ))}
      </div>

      <div className="mt-4 flex items-start gap-3">
        <p className="text-phrase flex-1" lang="en">
          {variant.en}
        </p>
        <ListenButton
          text={variant.en}
          className="mt-0.5"
          label="Listen"
        />
      </div>
      <p className="mt-1 text-sm text-ink-soft">{registers.find((item) => item.id === register)?.bn}</p>
      {variant.note ? <p className="mt-3 border-l-4 border-marigold pl-3 text-[0.95rem]">{variant.note}</p> : null}
      <button
        type="button"
        disabled={said}
        onClick={() => {
          learner.logMinutes(1);
          setSaid(true);
        }}
        className="mt-4 text-sm font-semibold text-ink-soft underline decoration-mist decoration-2 underline-offset-4 hover:text-ink disabled:no-underline disabled:text-leaf disabled:opacity-100"
      >
        {said ? "Counted towards today's minutes" : "I said it out loud"}
      </button>
    </li>
  );
}
