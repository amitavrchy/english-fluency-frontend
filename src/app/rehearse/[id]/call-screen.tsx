"use client";

import { useQuery } from "@tanstack/react-query";
import { Captions, Mic, MicOff, PhoneCall, PhoneOff, Subtitles } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AiCoachPanel } from "@/features/coach/ai-coach-panel";
import type { CoachAnswer } from "@/lib/ai/coach";
import { listMissions } from "@/lib/api/endpoints";
import type { Rehearsal } from "@/lib/api/types";
import { speak, stopSpeaking } from "@/lib/audio/speak";
import { useRecorder } from "@/lib/audio/use-recorder";
import { captionsSupported, useCaptions } from "@/lib/speech/use-captions";
import { learner, useLearner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";

type Phase = "ready" | "live" | "ended";

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export function CallScreen({ rehearsal }: { rehearsal: Rehearsal }) {
  const [phase, setPhase] = useState<Phase>("ready");
  const [index, setIndex] = useState(0);
  const [heard, setHeard] = useState(-1);
  const [remaining, setRemaining] = useState(0);
  const [subtitles, setSubtitles] = useState(true);
  const [elapsed, setElapsed] = useState(0);
  const recorder = useRecorder();
  const captions = useCaptions();
  // Coach mode: captions of each answer, reviewed by the AI coach (Pro) after the call.
  const [coachMode, setCoachMode] = useState(false);
  const [answers, setAnswers] = useState<CoachAnswer[]>([]);
  const answerStart = useRef<{ index: number; at: number } | null>(null);
  const collected = useRef<CoachAnswer[]>([]);
  const startedAt = useRef(0);
  const indexRef = useRef(0);
  const remainingRef = useRef(0);
  const transcriptEnd = useRef<HTMLLIElement>(null);
  const line = rehearsal.lines[index];
  const speaking = phase === "live" && line?.speaker === "them" && heard !== index;

  /** Closes the answer in progress: timing always, captions in coach mode. */
  function closeAnswer() {
    const open = answerStart.current;
    if (!open) return;
    answerStart.current = null;
    const answerLine = rehearsal.lines[open.index];
    const question = [...rehearsal.lines.slice(0, open.index)].reverse().find((item) => item.speaker === "them");
    const transcript = coachMode ? captions.stop() : "";
    collected.current.push({
      question: question?.en ?? "",
      sampleAnswer: answerLine?.en,
      hints: answerLine?.hints,
      transcript,
      durationSec: Math.min((Date.now() - open.at) / 1000, answerLine?.seconds ?? 600),
      allottedSec: answerLine?.seconds ?? 20,
    });
  }

  function end() {
    closeAnswer();
    setAnswers(collected.current);
    stopSpeaking();
    recorder.stop();
    const seconds = Math.round((Date.now() - startedAt.current) / 1000);
    setElapsed(seconds);
    learner.finishRehearsal(rehearsal.id, Math.max(1, Math.round(seconds / 60)));
    setPhase("ended");
  }

  /** Moves to a line; learner lines get a fresh answer timer, past the last line the call ends. */
  function goTo(next: number) {
    if (next >= rehearsal.lines.length) {
      end();
      return;
    }
    closeAnswer();
    indexRef.current = next;
    setIndex(next);
    const nextLine = rehearsal.lines[next];
    if (nextLine.speaker === "you") {
      remainingRef.current = nextLine.seconds ?? 20;
      setRemaining(remainingRef.current);
      answerStart.current = { index: next, at: Date.now() };
      if (coachMode) captions.start();
    }
  }

  function start() {
    collected.current = [];
    answerStart.current = null;
    setAnswers([]);
    setElapsed(0);
    setHeard(-1);
    startedAt.current = Date.now();
    setPhase("live");
    goTo(0);
    void recorder.start();
  }

  // Partner lines play, then the call moves on by itself.
  useEffect(() => {
    if (phase !== "live" || line?.speaker !== "them") return;
    let cancelled = false;
    const at = index;
    void speak(line.en).then(() => {
      if (cancelled) return;
      setHeard(at);
      window.setTimeout(() => !cancelled && goTo(at + 1), 450);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, index]);

  // Answer countdown for learner lines.
  useEffect(() => {
    if (phase !== "live" || line?.speaker !== "you") return;
    const id = window.setInterval(() => {
      remainingRef.current -= 1;
      setRemaining(Math.max(0, remainingRef.current));
      if (remainingRef.current <= 0) {
        window.clearInterval(id);
        goTo(indexRef.current + 1);
      }
    }, 1000);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, index]);

  // Call clock.
  useEffect(() => {
    if (phase !== "live") return;
    const id = window.setInterval(() => setElapsed(Math.round((Date.now() - startedAt.current) / 1000)), 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  useEffect(() => {
    transcriptEnd.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [index]);

  useEffect(() => () => stopSpeaking(), []);

  return (
    <section
      aria-label={`Practice call with ${rehearsal.partner.name}`}
      className="overflow-hidden rounded-[1.75rem] bg-ink text-paper dark:bg-sheet dark:text-ink dark:shadow-[inset_0_0_0_1px_var(--mist)]"
    >
      {/* Call header */}
      <div className="flex items-center gap-4 px-5 pb-4 pt-6 sm:px-8">
        <span
          aria-hidden
          className={cn(
            "grid size-14 shrink-0 place-items-center rounded-full bg-marigold text-xl font-bold text-on-marigold",
            (phase === "ready" || speaking) && "animate-ring",
          )}
        >
          {rehearsal.partner.name.replace(/^(Ms\.|Mr\.|Officer)\s*/, "").charAt(0)}
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-h3">{rehearsal.partner.name}</p>
          <p className="text-sm opacity-75">
            {phase === "ready" && `${rehearsal.partner.role}, ready when you are`}
            {phase === "live" && (speaking ? "Speaking…" : `On call, ${clock(elapsed)}`)}
            {phase === "ended" && `Call ended, ${clock(elapsed)}`}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setSubtitles((value) => !value)}
          aria-pressed={subtitles}
          aria-label="Bangla subtitles"
          className={cn("grid size-10 place-items-center rounded-full", subtitles ? "bg-paper/15" : "opacity-60")}
        >
          <Subtitles className="size-5" aria-hidden />
        </button>
      </div>

      {phase === "ready" ? (
        <div className="px-5 pb-8 sm:px-8">
          <p className="max-w-[52ch] opacity-85">
            {rehearsal.title}: {rehearsal.lines.filter((l) => l.speaker === "you").length} answers, about {rehearsal.minutes} minutes.
            Your side is recorded on this phone only, so you can listen back at the end.
          </p>
          <p className="mt-1 text-sm opacity-70">আপনার রেকর্ডিং শুধু এই ফোনেই থাকবে।</p>
          {captionsSupported() ? (
            <label className="mt-5 flex max-w-[52ch] cursor-pointer items-start gap-3 rounded-control bg-paper/10 p-4 dark:bg-mist/40">
              <input
                type="checkbox"
                checked={coachMode}
                onChange={(event) => setCoachMode(event.target.checked)}
                className="mt-1 size-5 accent-[var(--marigold)]"
              />
              <span>
                <span className="flex items-center gap-2 font-semibold">
                  <Captions className="size-4" aria-hidden />
                  AI coach mode (Pro)
                </span>
                <span className="block text-sm opacity-80">
                  Shows live captions of your answers so the AI coach can review them after the call. Captions use your
                  browser’s speech service.
                </span>
              </span>
            </label>
          ) : null}
          <button type="button" onClick={start} className="btn btn-marigold mt-6 min-h-14 w-full text-lg sm:w-auto sm:px-8">
            <PhoneCall className="size-5" aria-hidden />
            Start the call
          </button>
        </div>
      ) : null}

      {phase !== "ready" ? (
        <ol aria-live="polite" className="max-h-[46vh] space-y-3 overflow-y-auto px-5 pb-4 sm:px-8">
          {rehearsal.lines.slice(0, Math.min(index + 1, rehearsal.lines.length)).map((item, i) => {
            const isCurrent = i === index && phase === "live";
            return (
              <li
                key={i}
                ref={i === index ? transcriptEnd : undefined}
                className={cn(
                  "max-w-[85%] rounded-2xl px-4 py-2.5",
                  item.speaker === "them" ? "rounded-tl-sm bg-paper/12 dark:bg-mist/50" : "ml-auto rounded-tr-sm bg-marigold text-on-marigold",
                  !isCurrent && "opacity-60",
                )}
              >
                {item.speaker === "them" ? (
                  <>
                    <p lang="en" className="text-phrase text-[1.1rem]">{item.en}</p>
                    {subtitles && item.bn ? <p className="text-sm opacity-80">{item.bn}</p> : null}
                  </>
                ) : isCurrent ? (
                  <p className="font-semibold">Your turn</p>
                ) : (
                  <p className="text-sm font-semibold">You answered</p>
                )}
              </li>
            );
          })}
        </ol>
      ) : null}

      {phase === "live" && line?.speaker === "you" ? (
        <div className="border-t border-paper/15 px-5 py-5 dark:border-mist sm:px-8">
          <div className="flex items-baseline justify-between gap-4">
            <p className="text-sm font-semibold opacity-80">You could start with</p>
            <p className="text-3xl font-bold tabular-nums" style={{ fontVariationSettings: '"wdth" 80' }} aria-label={`${remaining} seconds left`}>
              {remaining}s
            </p>
          </div>
          <ul className="mt-2 flex flex-wrap gap-2">
            {line.hints?.map((hint) => (
              <li key={hint} lang="en" className="rounded-full bg-paper/12 px-3 py-1 font-phrase dark:bg-mist/50">
                {hint}
              </li>
            ))}
          </ul>
          {coachMode ? (
            <p lang="en" aria-live="off" className="mt-3 min-h-12 rounded-control bg-paper/10 px-3 py-2 font-phrase dark:bg-mist/40">
              {captions.live || <span className="opacity-60">Start speaking. Your words appear here…</span>}
            </p>
          ) : null}
          {captions.error ? <p className="mt-2 text-sm text-marigold">{captions.error}</p> : null}
          <button type="button" onClick={() => goTo(index + 1)} className="btn btn-marigold mt-4 w-full sm:w-auto">
            I’ve answered
          </button>
        </div>
      ) : null}

      {phase === "live" ? (
        <div className="flex items-center justify-center gap-6 px-5 pb-7 pt-2">
          <span className="flex items-center gap-2 text-sm opacity-75">
            {recorder.status === "recording" ? <Mic className="size-4" aria-hidden /> : <MicOff className="size-4" aria-hidden />}
            {recorder.status === "recording" ? "Recording on this phone" : "Not recording"}
          </span>
          <button
            type="button"
            onClick={end}
            aria-label="End call"
            className="grid size-14 place-items-center rounded-full bg-redpen text-white"
          >
            <PhoneOff className="size-6" aria-hidden />
          </button>
        </div>
      ) : null}

      {phase === "ended" ? (
        <AfterCall rehearsal={rehearsal} recording={recorder.url} onAgain={start} answers={coachMode ? answers : null} />
      ) : null}
    </section>
  );
}

function AfterCall({
  rehearsal,
  recording,
  onAgain,
  answers,
}: {
  rehearsal: Rehearsal;
  recording: string | null;
  onAgain: () => void;
  /** Captured answers when coach mode was on. */
  answers: CoachAnswer[] | null;
}) {
  const state = useLearner();
  const missions = useQuery({ queryKey: ["missions"], queryFn: listMissions });
  const step = missions.data
    ?.find((mission) => mission.id === state.mission?.id)
    ?.steps?.find((item) => item.href === `/rehearse/${rehearsal.id}` && !state.doneSteps.includes(item.id));

  return (
    <div className="border-t border-paper/15 px-5 py-6 dark:border-mist sm:px-8">
      <p className="text-h2">You got through the whole call.</p>
      <p className="mt-1 opacity-80">
        Listen back once. Where did you pause longest? Do the call again tomorrow and try to beat it.
      </p>
      {recording ? (
        <audio controls src={recording} className="mt-4 w-full" aria-label="Your recording" />
      ) : (
        <p className="mt-3 text-sm opacity-70">
          No recording this time. Allow microphone access when your browser asks, and your answers will be saved here.
        </p>
      )}
      <div className="mt-5 flex flex-wrap gap-3">
        {step ? (
          <button type="button" onClick={() => learner.completeStep(step.id, 0)} className="btn btn-marigold">
            Mark today’s step done
          </button>
        ) : null}
        <button type="button" onClick={onAgain} className="btn bg-paper/12 text-inherit dark:bg-mist/60">
          Call again
        </button>
        <Link href="/today" className="btn bg-paper/12 text-inherit dark:bg-mist/60">
          Back to today
        </Link>
      </div>
      {answers && answers.length > 0 ? <AiCoachPanel rehearsal={rehearsal} answers={answers} /> : null}
      {!answers ? (
        <p className="mt-5 text-sm opacity-80">
          Want a score and a better version of each answer? Turn on <span className="font-semibold">AI coach mode</span> before your next call.
        </p>
      ) : null}
    </div>
  );
}
