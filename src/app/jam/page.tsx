"use client";

import { useQuery } from "@tanstack/react-query";
import { Pause, Play, SkipForward } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { ErrorBlock, LoadingBlock } from "@/components/query-state";
import { LevelFilter, useLevel } from "@/features/level-filter";
import { listShadowing, searchPhrases } from "@/lib/api/endpoints";
import { speak, stopSpeaking } from "@/lib/audio/speak";
import { learner, useLearner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";

interface JamLine {
  id: string;
  en: string;
  bn: string;
  audioUrl?: string | null;
}

type Beat = "listen" | "repeat" | "again" | "repeat-again";

const beatLabel: Record<Beat, { en: string; bn: string }> = {
  listen: { en: "Listen", bn: "শুনুন" },
  repeat: { en: "Your turn, say it", bn: "এবার আপনি বলুন" },
  again: { en: "Once more", bn: "আরেকবার শুনুন" },
  "repeat-again": { en: "Say it again", bn: "আবার বলুন" },
};

const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

export default function JamPage() {
  const state = useLearner();
  const mission = state.mission?.id;
  const [level] = useLevel();
  const phrases = useQuery({ queryKey: ["phrases", "", mission, level], queryFn: () => searchPhrases({ mission, level }) });
  const shadowing = useQuery({ queryKey: ["shadowing", level], queryFn: () => listShadowing({ level }) });

  const lines = useMemo<JamLine[]>(() => {
    const fromPhrases: JamLine[] = (phrases.data ?? []).flatMap((phrase) => {
      const variants = phrase.variants ?? [];
      if (phrase.locked || variants.length === 0) return [];
      const variant = variants.find((item) => item.register === "polite") ?? variants[0];
      return [{ id: phrase.id, en: variant.en, bn: phrase.bn }];
    });
    const fromShadowing: JamLine[] = (shadowing.data?.items ?? []).filter((sentence) => !sentence.locked).map((sentence) => ({
      id: sentence.id,
      en: sentence.text,
      bn: sentence.bnTranslation,
      audioUrl: sentence.audioUrl || null,
    }));
    return [...fromPhrases, ...fromShadowing];
  }, [phrases.data, shadowing.data]);

  const [playing, setPlaying] = useState(false);
  const [index, setIndex] = useState(0);
  const [beat, setBeat] = useState<Beat>("listen");
  const [slow, setSlow] = useState(false);
  const [done, setDone] = useState(0);
  const run = useRef(0);
  const startedAt = useRef(0);
  const wakeLock = useRef<WakeLockSentinel | null>(null);

  const line = lines.length ? lines[index % lines.length] : undefined;

  useEffect(() => {
    if (!playing || !line) return;
    const token = ++run.current;
    const alive = () => run.current === token;
    const rate = slow ? 0.8 : 1;
    const gap = Math.max(2200, line.en.split(" ").length * 520) / rate;
    (async () => {
      setBeat("listen");
      await speak(line.en, { audioUrl: line.audioUrl, rate });
      if (!alive()) return;
      setBeat("repeat");
      await sleep(gap);
      if (!alive()) return;
      setBeat("again");
      await speak(line.en, { audioUrl: line.audioUrl, rate });
      if (!alive()) return;
      setBeat("repeat-again");
      await sleep(gap);
      if (!alive()) return;
      setDone((value) => value + 1);
      setIndex((value) => value + 1);
    })();
    return () => {
      run.current += 1;
      stopSpeaking();
    };
  }, [playing, line, slow]);

  useEffect(() => () => {
    stopSpeaking();
    void wakeLock.current?.release();
  }, []);

  async function toggle() {
    if (playing) {
      setPlaying(false);
      learner.logMinutes(Math.round((Date.now() - startedAt.current) / 60_000));
      void wakeLock.current?.release();
      wakeLock.current = null;
      return;
    }
    startedAt.current = Date.now();
    setPlaying(true);
    try {
      wakeLock.current = (await navigator.wakeLock?.request("screen")) ?? null;
    } catch {
      // Not supported or refused; playback still works with the screen on.
    }
  }

  if (phrases.isPending || shadowing.isPending) return <LoadingBlock />;
  if (phrases.error) return <ErrorBlock error={phrases.error} />;

  return (
    <div>
      <PageHeader
        title="Jam mode"
        bn="জ্যাম মোড"
        description="Stuck in traffic or on a long bus ride? Put your earphones in. You'll hear a line, repeat it, hear it again and repeat once more. The screen stays awake, so turn the brightness down."
      />
      <LevelFilter />

      <section aria-live="polite" className="sheet flex min-h-[22rem] flex-col justify-between gap-8 p-6 sm:p-8">
        {line ? (
          <>
            <div>
              <p className={cn("text-h3", beat.startsWith("repeat") ? "text-leaf" : "text-ink-soft")}>
                {playing ? beatLabel[beat].en : "Ready"}
                {playing ? <span className="ml-2 font-normal">{beatLabel[beat].bn}</span> : null}
              </p>
              <p lang="en" className="text-phrase mt-4 text-[clamp(1.6rem,1.2rem+2vw,2.4rem)] leading-snug">
                {line.en}
              </p>
              <p className="mt-2 text-lg text-ink-soft">{line.bn}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={toggle} className="btn btn-ink min-h-16 min-w-40 text-lg">
                {playing ? <Pause className="size-6" aria-hidden /> : <Play className="size-6" aria-hidden />}
                {playing ? "Pause" : "Start"}
              </button>
              <button type="button" onClick={() => setIndex((value) => value + 1)} className="btn btn-quiet min-h-16" aria-label="Next line">
                <SkipForward className="size-6" aria-hidden />
              </button>
              <label className="ml-auto flex items-center gap-2 font-semibold">
                <input type="checkbox" checked={slow} onChange={(event) => setSlow(event.target.checked)} className="size-5 accent-[var(--ink)]" />
                Slower
              </label>
            </div>
          </>
        ) : (
          <p className="text-ink-soft">There are no lines to play yet. Pick a mission first, then come back.</p>
        )}
      </section>
      <p className="mt-4 text-ink-soft">
        {done === 0 ? `${lines.length} lines in this session.` : `${done} of ${lines.length} lines repeated.`}
      </p>
    </div>
  );
}
