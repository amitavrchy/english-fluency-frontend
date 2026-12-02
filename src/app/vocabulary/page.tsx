"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/query-state";
import { PageHeader } from "@/components/page-header";
import { LevelFilter } from "@/features/level-filter";
import { listWords } from "@/lib/api/endpoints";
import type { CefrLevel } from "@/lib/api/types";

export default function VocabularyPage() {
  const [level, setLevel] = useState<CefrLevel | undefined>();
  const [q, setQ] = useState("");
  const { data, error, isPending } = useQuery({
    queryKey: ["words", level, q],
    queryFn: () => listWords({ level, q: q.trim() || undefined }),
  });

  return (
    <div>
      <PageHeader
        title="Vocabulary"
        bn="শব্দভান্ডার"
        description="Most useful words first. Bangla meaning, pronunciation and examples for each."
      />
      <input
        type="search"
        value={q}
        onChange={(event) => setQ(event.target.value)}
        placeholder="Search a word…"
        aria-label="Search words"
        className="mb-4 w-full rounded-md border border-border bg-card px-3 py-2"
      />
      <LevelFilter value={level} onChange={setLevel} />
      {isPending ? <LoadingBlock /> : null}
      {error ? <ErrorBlock error={error} /> : null}
      {data && data.items.length === 0 ? <EmptyBlock>No words yet. Content is imported by the backend.</EmptyBlock> : null}
      <ul className="grid gap-3 sm:grid-cols-2">
        {data?.items.map((word) => (
          <li key={word.id} className="rounded-xl border border-border bg-card p-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-h3">{word.lemma}</h2>
              <span className="rounded bg-secondary px-2 text-xs text-secondary-foreground">{word.level}</span>
            </div>
            <p className="text-sm text-muted-foreground">
              {word.partOfSpeech.toLowerCase()} {word.ipa ? `· ${word.ipa}` : ""}{" "}
              {word.banglaPronunciation ? `· ${word.banglaPronunciation}` : ""}
            </p>
            {word.meanings[0] ? (
              <p className="mt-2">
                {word.meanings[0].bnMeaning}
                <span className="block text-sm text-muted-foreground">{word.meanings[0].enDefinition}</span>
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </div>
  );
}
