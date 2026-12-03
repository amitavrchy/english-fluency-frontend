"use client";

import { useEffect, useState } from "react";
import type { SpeakingPrompt } from "@/lib/api/types";
import { learner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";

type Phase = "idle" | "prepare" | "speak" | "done";

/** Prep countdown, then speaking countdown. Pure client-side timer: no recording, no AI. */
export function TimedPrompt({ prompt }: { prompt: SpeakingPrompt }) {
  const [timer, setTimer] = useState<{ phase: Phase; remaining: number }>({ phase: "idle", remaining: 0 });
  const { phase, remaining } = timer;
  const { prepSeconds, speakSeconds } = prompt;

  useEffect(() => {
    if (phase !== "prepare" && phase !== "speak") return;
    const id = window.setInterval(() => {
      setTimer((current) => {
        if (current.remaining > 1) return { ...current, remaining: current.remaining - 1 };
        if (current.phase === "prepare") return { phase: "speak", remaining: speakSeconds };
        return { phase: "done", remaining: 0 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, speakSeconds]);

  useEffect(() => {
    if (phase === "done") learner.logMinutes(Math.max(1, Math.round((prepSeconds + speakSeconds) / 60)));
  }, [phase, prepSeconds, speakSeconds]);

  const total = phase === "prepare" ? prepSeconds : speakSeconds;
  const running = phase === "prepare" || phase === "speak";

  return (
    <div className={cn("sheet overflow-hidden", phase === "speak" && "shadow-[inset_0_0_0_2px_var(--leaf)]")}>
      <div className="p-5">
        {prompt.topic ? <p className="text-sm text-ink-soft">{prompt.topic}</p> : null}
        <p lang="en" className="text-phrase">{prompt.prompt}</p>
        {prompt.bnPrompt ? <p className="text-ink-soft">{prompt.bnPrompt}</p> : null}
        {prompt.usefulPhrases.length > 0 ? (
          <ul className="mt-3 flex flex-wrap gap-2">
            {prompt.usefulPhrases.map((phrase) => (
              <li key={phrase.en} lang="en" className="rounded-full bg-paper px-3 py-1 font-phrase text-[0.95rem]">
                {phrase.en}
              </li>
            ))}
          </ul>
        ) : null}
        <div className="mt-5 flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setTimer({ phase: "prepare", remaining: prepSeconds })}
            disabled={running}
            className="btn btn-ink"
          >
            {phase === "done" ? "Try again" : "Start"}
          </button>
          <p aria-live="polite" className="font-semibold">
            {phase === "idle" && `${prepSeconds}s to plan, then ${speakSeconds}s to speak`}
            {phase === "prepare" && <span>Plan your answer: <span className="tabular-nums">{remaining}s</span></span>}
            {phase === "speak" && <span className="text-leaf">Speak now: <span className="tabular-nums">{remaining}s</span></span>}
            {phase === "done" && "Time's up. Did you keep going to the end?"}
          </p>
        </div>
      </div>
      {running ? (
        <div className="h-1.5 bg-mist" aria-hidden>
          <div
            className={cn("h-full transition-[width] duration-1000 ease-linear", phase === "speak" ? "bg-leaf" : "bg-marigold")}
            style={{ width: `${(remaining / total) * 100}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}
