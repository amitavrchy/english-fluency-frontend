"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/query-state";
import { PageHeader } from "@/components/page-header";
import { LevelFilter } from "@/features/level-filter";
import { TimedPrompt } from "@/features/timed-prompt";
import { listPrompts, listShadowing } from "@/lib/api/endpoints";
import type { CefrLevel } from "@/lib/api/types";

export default function SpeakingPage() {
  const [level, setLevel] = useState<CefrLevel | undefined>();
  const prompts = useQuery({ queryKey: ["prompts", level], queryFn: () => listPrompts({ level }) });
  const shadowing = useQuery({ queryKey: ["shadowing", level], queryFn: () => listShadowing({ level }) });

  return (
    <div>
      <PageHeader
        title="Speaking"
        bn="স্পিকিং"
        description="Speak a little every day. Shadow native audio, then try a timed prompt."
      />
      <LevelFilter value={level} onChange={setLevel} />

      <section className="mb-10">
        <h2 className="text-h2 mb-3">Timed prompts</h2>
        {prompts.isPending ? <LoadingBlock /> : null}
        {prompts.error ? <ErrorBlock error={prompts.error} /> : null}
        {prompts.data && prompts.data.items.length === 0 ? <EmptyBlock>No prompts yet.</EmptyBlock> : null}
        <div className="grid gap-4">
          {prompts.data?.items.map((prompt) => <TimedPrompt key={prompt.id} prompt={prompt} />)}
        </div>
      </section>

      <section>
        <h2 className="text-h2 mb-3">Shadowing</h2>
        {shadowing.isPending ? <LoadingBlock /> : null}
        {shadowing.error ? <ErrorBlock error={shadowing.error} /> : null}
        {shadowing.data && shadowing.data.items.length === 0 ? (
          <EmptyBlock>No shadowing sentences yet. Native audio is imported by the backend.</EmptyBlock>
        ) : null}
        <ul className="grid gap-3">
          {shadowing.data?.items.map((sentence) => (
            <li key={sentence.id} className="rounded-xl border border-border bg-card p-4">
              <p className="font-medium">{sentence.text}</p>
              <p className="text-sm text-muted-foreground">{sentence.bnTranslation}</p>
              <audio controls preload="none" src={sentence.audioUrl} className="mt-2 w-full" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
