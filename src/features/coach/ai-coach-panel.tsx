"use client";

import { Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import type { Rehearsal } from "@/lib/api/types";
import { type CoachAnswer, CoachError, type Evaluation, coachConfigured, requestEvaluation } from "@/lib/ai/coach";
import { countFillers, wordsPerMinute } from "@/lib/ai/metrics";
import { useLearner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";
import { CoachReport } from "./coach-report";

/**
 * After a call in coach mode: the learner checks the captions of each answer, then asks the
 * AI coach (Pro, english-fluency-ai) for a review.
 */
export function AiCoachPanel({ rehearsal, answers: captured }: { rehearsal: Rehearsal; answers: CoachAnswer[] }) {
  const state = useLearner();
  const [answers, setAnswers] = useState(captured);
  const [status, setStatus] = useState<"edit" | "loading" | "done">("edit");
  const [error, setError] = useState<CoachError | null>(null);
  const [report, setReport] = useState<Evaluation | null>(null);

  if (!coachConfigured()) return <CoachUpsell reason="soon" />;
  if (report) return <CoachReport evaluation={report} answers={answers} />;

  const empty = answers.every((answer) => !answer.transcript.trim());

  async function submit() {
    setStatus("loading");
    setError(null);
    try {
      const result = await requestEvaluation({
        rehearsal: { id: rehearsal.id, title: rehearsal.title, missionId: rehearsal.missionId, partnerRole: rehearsal.partner.role },
        level: state.placement?.level,
        answers,
        token: state.proToken,
      });
      setReport(result);
      setStatus("done");
    } catch (caught) {
      setError(caught instanceof CoachError ? caught : new CoachError("The review didn't finish. Try again.", "UNKNOWN"));
      setStatus("edit");
    }
  }

  if (error && (error.code === "UNAUTHORIZED" || error.code === "PRO_REQUIRED")) return <CoachUpsell reason="pro" />;

  return (
    <section aria-labelledby="coach" className="mt-6 rounded-sheet bg-paper p-5 text-ink sm:p-6">
      <h3 id="coach" className="flex items-center gap-2 text-h3">
        <Sparkles className="size-5 text-marigold" aria-hidden />
        AI coach review
      </h3>
      <p className="mt-1 text-ink-soft">
        Check what the captions heard and fix any words they got wrong, then get your review. Only the text and timing are sent;
        your recording stays on this phone.
      </p>
      <ol className="mt-4 space-y-4">
        {answers.map((answer, i) => (
          <li key={i}>
            <label htmlFor={`answer-${i}`} className="block font-semibold">
              {i + 1}. <span lang="en">{answer.question}</span>
            </label>
            <textarea
              id={`answer-${i}`}
              lang="en"
              rows={3}
              value={answer.transcript}
              onChange={(event) =>
                setAnswers((current) => current.map((item, j) => (j === i ? { ...item, transcript: event.target.value } : item)))
              }
              placeholder="No captions for this answer. Type roughly what you said."
              className="mt-1 w-full rounded-control bg-sheet px-3 py-2 font-phrase text-[1.02rem] shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
            />
            <p className="text-sm text-ink-soft">
              {Math.round(answer.durationSec)}s of {answer.allottedSec}s
              {answer.transcript.trim()
                ? `, ${wordsPerMinute(answer.transcript, answer.durationSec)} words/min, ${countFillers(answer.transcript)} fillers`
                : ""}
            </p>
          </li>
        ))}
      </ol>
      {error ? (
        <p role="alert" className="mt-4 rounded-control bg-redpen-wash px-4 py-3 text-redpen">
          {error.message}
        </p>
      ) : null}
      <button
        type="button"
        onClick={submit}
        disabled={empty || status === "loading"}
        className={cn("btn btn-ink mt-5 w-full sm:w-auto", status === "loading" && "cursor-wait")}
      >
        {status === "loading" ? "Reviewing your call… about 20 seconds" : "Get my AI review"}
      </button>
    </section>
  );
}

function CoachUpsell({ reason }: { reason: "soon" | "pro" }) {
  return (
    <section className="mt-6 rounded-sheet bg-marigold-wash p-5 text-ink sm:p-6">
      <h3 className="flex items-center gap-2 text-h3">
        <Sparkles className="size-5" aria-hidden />
        Want to know how interview-ready you are?
      </h3>
      <p className="mt-1">
        The AI coach reads your answers and scores content, structure, grammar, vocabulary, fluency and tone. You get the exact
        phrases to fix, explained in Bangla, and a better version of each answer in your own words.
      </p>
      <p className="mt-1 text-ink-soft">এআই কোচ আপনার প্রতিটা উত্তর দেখে বলে দেবে কোথায় ভুল, কীভাবে আরও ভালো বলা যায়।</p>
      <Link href="/pricing" className="btn btn-ink mt-4">
        {reason === "pro" ? "Get Pro for AI reviews" : "See Pro"}
      </Link>
    </section>
  );
}
