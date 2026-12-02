"use client";

import { useEffect, useState } from "react";
import type { SpeakingPrompt } from "@/lib/api/types";

type Phase = "idle" | "prepare" | "speak" | "done";

/** Prep countdown, then speaking countdown. Pure client-side timer: no recording, no AI. */
export function TimedPrompt({ prompt }: { prompt: SpeakingPrompt }) {
  const [timer, setTimer] = useState<{ phase: Phase; remaining: number }>({
    phase: "idle",
    remaining: 0,
  });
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

  function start() {
    setTimer({ phase: "prepare", remaining: prepSeconds });
  }

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <p className="text-lg font-medium">{prompt.prompt}</p>
      {prompt.bnPrompt ? <p className="text-muted-foreground">{prompt.bnPrompt}</p> : null}
      {prompt.usefulPhrases.length > 0 ? (
        <ul className="mt-2 flex flex-wrap gap-2 text-sm">
          {prompt.usefulPhrases.map((phrase) => (
            <li key={phrase.en} className="rounded-md bg-secondary px-2 py-1 text-secondary-foreground">
              {phrase.en}
              {phrase.bn ? <span className="ml-1 opacity-70">({phrase.bn})</span> : null}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="mt-4 flex items-center gap-4">
        <button
          type="button"
          onClick={start}
          disabled={phase === "prepare" || phase === "speak"}
          className="rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
        >
          {phase === "done" ? "Try again" : "Start"}
        </button>
        <p aria-live="polite" className="font-mono text-lg">
          {phase === "idle" && `${prompt.prepSeconds}s to prepare, then ${prompt.speakSeconds}s to speak`}
          {phase === "prepare" && `Prepare… ${remaining}s`}
          {phase === "speak" && `Speak now! ${remaining}s`}
          {phase === "done" && "Time is up. Well done!"}
        </p>
      </div>
    </div>
  );
}
