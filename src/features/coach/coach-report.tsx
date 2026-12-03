"use client";

import { Bookmark, Check } from "lucide-react";
import { useState } from "react";
import { ListenButton } from "@/components/listen-button";
import type { CoachAnswer, Evaluation } from "@/lib/ai/coach";
import { toBanglaDigits } from "@/lib/learner/logic";
import { learner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";

const readinessCopy: Record<Evaluation["readiness"], { label: string; bn: string; tone: string }> = {
  needs_practice: { label: "Needs more practice", bn: "আরও অনুশীলন দরকার", tone: "bg-redpen-wash text-redpen" },
  getting_there: { label: "Getting there", bn: "ভালো এগোচ্ছেন", tone: "bg-marigold-wash text-ink" },
  interview_ready: { label: "Interview-ready", bn: "ইন্টারভিউয়ের জন্য প্রস্তুত", tone: "bg-leaf-wash text-leaf" },
};

const rubricLabels: Record<keyof Evaluation["rubric"], string> = {
  content: "Content",
  structure: "Structure",
  grammar: "Grammar",
  vocabulary: "Vocabulary",
  fluency: "Fluency",
  professionalism: "Tone",
};

export function CoachReport({ evaluation, answers }: { evaluation: Evaluation; answers: CoachAnswer[] }) {
  const readiness = readinessCopy[evaluation.readiness];
  const [open, setOpen] = useState(0);
  const [savedPhrases, setSavedPhrases] = useState<string[]>([]);

  return (
    <section aria-labelledby="report" className="animate-card-in mt-6 rounded-sheet bg-paper p-5 text-ink sm:p-7">
      <h3 id="report" className="sr-only">Your AI review</h3>
      <div className="flex flex-wrap items-end gap-x-5 gap-y-2">
        <p className="relative pt-3">
          <span aria-hidden className="absolute left-0 top-0 h-2 w-24 rounded-full bg-marigold" />
          <span className="text-[4.5rem] font-extrabold leading-none" style={{ fontVariationSettings: '"wdth" 75' }}>
            {toBanglaDigits(evaluation.overallScore)}
          </span>
          <span className="ml-1 text-h3 text-ink-soft">/১০০</span>
        </p>
        <p className={cn("mb-2 rounded-full px-3 py-1 font-semibold", readiness.tone)}>
          {readiness.label} <span className="ml-1 font-normal opacity-80">{readiness.bn}</span>
        </p>
      </div>
      <p className="mt-3 max-w-[60ch]">{evaluation.summary}</p>
      <p className="max-w-[60ch] text-ink-soft">{evaluation.summaryBn}</p>

      <dl className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2">
        {(Object.keys(rubricLabels) as (keyof Evaluation["rubric"])[]).map((key) => {
          const item = evaluation.rubric[key];
          return (
            <div key={key}>
              <dt className="flex items-baseline justify-between text-sm font-semibold">
                {rubricLabels[key]}
                <span className="tabular-nums">{item.score}/10</span>
              </dt>
              <dd>
                <span className="mt-1 block h-2 overflow-hidden rounded-full bg-mist" aria-hidden>
                  <span
                    className={cn("block h-full rounded-full", item.score >= 7 ? "bg-leaf" : item.score >= 5 ? "bg-marigold" : "bg-redpen")}
                    style={{ width: `${item.score * 10}%` }}
                  />
                </span>
                <span className="mt-1 block text-sm text-ink-soft">{item.comment}</span>
              </dd>
            </div>
          );
        })}
      </dl>

      <h4 className="mt-8 text-h3">Fix these first</h4>
      <ol className="mt-2 space-y-3">
        {evaluation.topImprovements.map((item, i) => (
          <li key={i} className="grid grid-cols-[1.75rem_1fr] gap-2">
            <span className="grid size-7 place-items-center rounded-full bg-ink text-sm font-bold text-paper">{i + 1}</span>
            <div>
              <p className="font-semibold">{item.title}</p>
              <p>{item.detail}</p>
              <p className="text-ink-soft">{item.detailBn}</p>
            </div>
          </li>
        ))}
      </ol>

      <h4 className="mt-8 text-h3">Answer by answer</h4>
      <ul className="mt-2 divide-y divide-mist border-y border-mist">
        {evaluation.answers.map((answer) => {
          const source = answers[answer.index];
          const expanded = open === answer.index;
          return (
            <li key={answer.index}>
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setOpen(expanded ? -1 : answer.index)}
                className="flex w-full items-baseline gap-3 py-3 text-left"
              >
                <span className="shrink-0 font-bold tabular-nums">{answer.score}/10</span>
                <span lang="en" className="flex-1 font-semibold">{source?.question}</span>
              </button>
              {expanded ? (
                <div className="space-y-3 pb-5">
                  <p className="flex gap-2 text-leaf">
                    <Check className="mt-1 size-4 shrink-0" aria-hidden />
                    {answer.whatWorked}
                  </p>
                  <div className="rounded-control bg-marigold-wash px-4 py-3">
                    <p className="font-semibold">{answer.improve}</p>
                    <p>{answer.improveBn}</p>
                  </div>
                  {answer.corrections.length ? (
                    <ul className="space-y-2">
                      {answer.corrections.map((fix, k) => (
                        <li key={k}>
                          <p lang="en" className="font-phrase">
                            <span className="text-ink-soft line-through decoration-redpen decoration-2">{fix.original}</span>{" "}
                            <span className="font-semibold">{fix.corrected}</span>
                          </p>
                          <p className="text-sm text-ink-soft">{fix.whyBn}</p>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  <div>
                    <p className="text-sm font-semibold text-ink-soft">A stronger way to say it</p>
                    <div className="mt-1 flex items-start gap-3">
                      <p lang="en" className="text-phrase flex-1">{answer.betterAnswer}</p>
                      <ListenButton text={answer.betterAnswer} label="Listen to the better answer" />
                    </div>
                  </div>
                </div>
              ) : null}
            </li>
          );
        })}
      </ul>

      {evaluation.strengths.length ? (
        <>
          <h4 className="mt-8 text-h3">What you did well</h4>
          <ul className="mt-2 space-y-1">
            {evaluation.strengths.map((strength, i) => (
              <li key={i} className="flex gap-2">
                <Check className="mt-1 size-4 shrink-0 text-leaf" aria-hidden />
                {strength}
              </li>
            ))}
          </ul>
        </>
      ) : null}

      <h4 className="mt-8 text-h3">Phrases for next time</h4>
      <ul className="mt-2 space-y-2">
        {evaluation.phrasesToLearn.map((phrase) => {
          const saved = savedPhrases.includes(phrase.en);
          return (
            <li key={phrase.en} className="flex items-start gap-3">
              <div className="flex-1">
                <p lang="en" className="font-phrase text-[1.05rem]">{phrase.en}</p>
                <p className="text-sm text-ink-soft">{phrase.bn}</p>
              </div>
              <ListenButton text={phrase.en} />
              <button
                type="button"
                disabled={saved}
                onClick={() => {
                  learner.saveHeard(phrase.en, phrase.bn);
                  setSavedPhrases((current) => [...current, phrase.en]);
                }}
                aria-label={saved ? `${phrase.en} saved` : `Save “${phrase.en}” to my words`}
                className={cn("grid size-10 place-items-center rounded-full", saved ? "bg-leaf-wash text-leaf" : "bg-mist/70 hover:bg-mist")}
              >
                {saved ? <Check className="size-4" aria-hidden /> : <Bookmark className="size-4" aria-hidden />}
              </button>
            </li>
          );
        })}
      </ul>

      <p className="mt-8 rounded-control bg-ink px-4 py-3 text-paper dark:bg-sheet dark:text-ink">
        <span className="font-semibold">Next: </span>
        {evaluation.nextStep}
      </p>
      <p className="mt-3 text-sm text-ink-soft">
        {evaluation.remainingToday} AI {evaluation.remainingToday === 1 ? "review" : "reviews"} left today. The coach judges your words and
        timing, not your accent.
      </p>
    </section>
  );
}
