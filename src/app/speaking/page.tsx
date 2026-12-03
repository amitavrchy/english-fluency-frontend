"use client";

import { useQuery } from "@tanstack/react-query";
import { Mic, Square } from "lucide-react";
import { useState } from "react";
import { ListenButton } from "@/components/listen-button";
import { PageHeader } from "@/components/page-header";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/query-state";
import { LevelFilter } from "@/features/level-filter";
import { TimedPrompt } from "@/features/timed-prompt";
import { listPrompts, listShadowing } from "@/lib/api/endpoints";
import type { CefrLevel, ShadowingSentence } from "@/lib/api/types";
import { useRecorder } from "@/lib/audio/use-recorder";
import { learner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";

export default function SpeakingPage() {
  const [level, setLevel] = useState<CefrLevel | undefined>();
  const prompts = useQuery({ queryKey: ["prompts", level], queryFn: () => listPrompts({ level }) });
  const shadowing = useQuery({ queryKey: ["shadowing", level], queryFn: () => listShadowing({ level }) });

  return (
    <div>
      <PageHeader
        title="Speaking"
        bn="স্পিকিং"
        description="Shadow a native line until it sounds like yours, then speak on your own against the clock."
      />
      <LevelFilter value={level} onChange={setLevel} />

      <section aria-labelledby="shadowing" className="mb-14">
        <h2 id="shadowing" className="text-h2">Shadowing</h2>
        <p className="mb-4 text-ink-soft">Listen, record yourself saying the same line, then play both and compare.</p>
        {shadowing.isPending ? <LoadingBlock /> : null}
        {shadowing.error ? <ErrorBlock error={shadowing.error} /> : null}
        {shadowing.data && shadowing.data.items.length === 0 ? <EmptyBlock>No shadowing lines at this level yet. Try another level.</EmptyBlock> : null}
        <ul className="space-y-3">
          {shadowing.data?.items.map((sentence) => <ShadowRow key={sentence.id} sentence={sentence} />)}
        </ul>
      </section>

      <section aria-labelledby="prompts-title" id="prompts" className="scroll-mt-20">
        <h2 id="prompts-title" className="text-h2">Speak against the clock</h2>
        <p className="mb-4 text-ink-soft">Read the question, plan in the prep time, then keep talking until the timer ends.</p>
        {prompts.isPending ? <LoadingBlock /> : null}
        {prompts.error ? <ErrorBlock error={prompts.error} /> : null}
        {prompts.data && prompts.data.items.length === 0 ? <EmptyBlock>No prompts at this level yet. Try another level.</EmptyBlock> : null}
        <div className="space-y-4">
          {prompts.data?.items.map((prompt) => <TimedPrompt key={prompt.id} prompt={prompt} />)}
        </div>
      </section>
    </div>
  );
}

function ShadowRow({ sentence }: { sentence: ShadowingSentence }) {
  const recorder = useRecorder();
  const [slow, setSlow] = useState(false);
  const recording = recorder.status === "recording";

  return (
    <li className="sheet p-5">
      <div className="flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p lang="en" className="text-phrase">{sentence.text}</p>
          <p className="text-ink-soft">{sentence.bnTranslation}</p>
        </div>
        <ListenButton text={sentence.text} audioUrl={sentence.audioUrl || null} rate={slow ? 0.75 : 1} />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => {
            if (recording) {
              recorder.stop();
              learner.logMinutes(1);
            } else void recorder.start();
          }}
          className={cn("btn min-h-10", recording ? "bg-redpen text-white" : "btn-quiet")}
        >
          {recording ? <Square className="size-4" aria-hidden /> : <Mic className="size-4" aria-hidden />}
          {recording ? "Stop" : recorder.url ? "Record again" : "Record yourself"}
        </button>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={slow} onChange={(event) => setSlow(event.target.checked)} className="size-4 accent-[var(--ink)]" />
          Slower audio
        </label>
      </div>
      {recorder.url && !recording ? <audio controls src={recorder.url} className="mt-3 w-full" aria-label="Your recording" /> : null}
      {recorder.status === "denied" ? (
        <p className="mt-2 text-sm text-redpen">Microphone access is blocked. Allow it in your browser’s site settings, then try again.</p>
      ) : null}
      {recorder.status === "unsupported" ? (
        <p className="mt-2 text-sm text-redpen">This browser can’t record audio. Open the app in Chrome or Safari to record.</p>
      ) : null}
    </li>
  );
}
