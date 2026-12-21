"use client";

import { useQuery } from "@tanstack/react-query";
import { Bookmark, BookmarkCheck, Search } from "lucide-react";
import { useDeferredValue, useState } from "react";
import Link from "next/link";
import { ListenButton } from "@/components/listen-button";
import { LockedBadge } from "@/components/pro-gate";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/query-state";
import { useAuth } from "@/providers/auth-provider";
import { LevelFilter, useLevel } from "@/features/level-filter";
import { listWords } from "@/lib/api/endpoints";
import type { Word } from "@/lib/api/types";
import { dayKey, isDue } from "@/lib/learner/logic";
import { learner, useLearner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";

const PAGE = 60;

export function BrowseWords() {
  const [level] = useLevel();
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const query = useDeferredValue(q.trim());
  const state = useLearner();
  const { data, error, isPending } = useQuery({
    queryKey: ["words", level, query],
    queryFn: () => listWords({ level, q: query || undefined }),
  });
  const savedCount = Object.keys(state.saved).length;
  const due = Object.values(state.saved).filter((word) => isDue(word, dayKey())).length;

  return (
    <section aria-labelledby="browse">
      <h2 id="browse" className="text-h2">All words</h2>
      <p className="mb-4 text-ink-soft">Advanced first: C1, C2, then B2. {savedCount} saved{due > 0 ? `, ${due} due today` : ""}.</p>

      <label className="mb-4 flex min-h-12 items-center gap-3 rounded-control bg-sheet px-4 shadow-[inset_0_0_0_1.5px_var(--mist)] focus-within:shadow-[inset_0_0_0_2px_var(--ink)]">
        <Search className="size-5 text-ink-soft" aria-hidden />
        <span className="sr-only">Search words</span>
        <input
          type="search"
          value={q}
          onChange={(event) => setQ(event.target.value)}
          placeholder="Search in English or Bangla"
          className="h-full min-w-0 flex-1 bg-transparent outline-none"
        />
      </label>
      <LevelFilter />

      {isPending ? <LoadingBlock /> : null}
      {error ? <ErrorBlock error={error} /> : null}
      {data && data.items.length === 0 ? <EmptyBlock>No words match “{q}”. Check the spelling or try another level.</EmptyBlock> : null}
      {data ? (
        <p className="mb-2 text-sm text-ink-soft">
          {data.items.length.toLocaleString("en")} {data.items.length === 1 ? "word" : "words"}
          {level ? ` at ${level}` : ""}
        </p>
      ) : null}
      <ul className="divide-y divide-mist border-y border-mist">
        {data?.items.slice(0, limit).map((word) => <WordRow key={word.id} word={word} saved={!!state.saved[word.id]} />)}
      </ul>
      {data && data.items.length > limit ? (
        <button type="button" onClick={() => setLimit((current) => current + PAGE)} className="btn btn-quiet mt-4 w-full">
          Show {Math.min(PAGE, data.items.length - limit)} more
        </button>
      ) : null}
    </section>
  );
}

function WordRow({ word, saved }: { word: Word; saved: boolean }) {
  const { openUpgradeModal } = useAuth();
  const meaning = (word.meanings ?? [])[0];
  if (word.locked) {
    return (
      <li className="flex flex-wrap items-center justify-between gap-4 py-5 opacity-90">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h3 lang="en" className="text-h2">{word.lemma}</h3>
            <span className="text-ink-soft">{word.partOfSpeech.toLowerCase()}, {word.level}</span>
          </div>
          <p className="mt-1 text-sm text-ink-soft">Unlock Bangla meaning, English definition, pronunciation &amp; examples with Pro.</p>
        </div>
        <button type="button" onClick={() => openUpgradeModal(word.lemma)} className="btn btn-marigold text-sm shrink-0">
          <LockedBadge compact /> Unlock
        </button>
      </li>
    );
  }
  return (
    <li className="flex gap-4 py-5">
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h3 lang="en" className="text-h2">{word.lemma}</h3>
          <span className="text-ink-soft">
            {word.partOfSpeech.toLowerCase()}, {word.level}
          </span>
          {word.stress ? <span className="text-sm text-ink-soft" lang="en">{word.stress}</span> : null}
        </div>
        <p className="text-ink-soft">
          {word.ipa ? <span lang="en">{word.ipa}</span> : null}
          {word.banglaPronunciation ? <span className="ml-3">“{word.banglaPronunciation}”</span> : null}
        </p>
        {word.context?.bn ? (
          <p className="mt-2 font-phrase text-[0.98rem] text-ink-soft">
            “{word.context.bn}”{" "}
            <Link href={`/stories/${word.context.storyId}`} className="font-sans text-sm font-semibold text-ink underline underline-offset-2">
              Read the story
            </Link>
          </p>
        ) : null}
        {meaning ? (
          <>
            <p className="mt-2 text-lg font-semibold">{meaning.bnMeaning}</p>
            <p lang="en" className="text-ink-soft">{meaning.enDefinition}</p>
          </>
        ) : null}
        {word.bnLearnerNote ? <p className="mt-2 border-l-4 border-marigold pl-3 text-[0.95rem]">{word.bnLearnerNote}</p> : null}
      </div>
      <div className="flex shrink-0 flex-col items-center gap-2">
        <ListenButton text={word.lemma} audioUrl={word.audioUrl} />
        <button
          type="button"
          onClick={() => learner.toggleSaved(word.id, word.lemma, meaning?.bnMeaning ?? "")}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${word.lemma} from saved words` : `Save ${word.lemma}`}
          className={cn(
            "grid size-10 place-items-center rounded-full",
            saved ? "bg-ink text-paper" : "bg-mist/70 hover:bg-mist",
          )}
        >
          {saved ? <BookmarkCheck className="size-[1.1rem]" aria-hidden /> : <Bookmark className="size-[1.1rem]" aria-hidden />}
        </button>
      </div>
    </li>
  );
}
