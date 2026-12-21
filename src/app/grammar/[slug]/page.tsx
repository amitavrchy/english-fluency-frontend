"use client";

import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Check, X } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ListenButton } from "@/components/listen-button";
import { ProUnlockCard } from "@/components/pro-gate";
import { EmptyBlock, ErrorBlock, LoadingBlock } from "@/components/query-state";
import { getGrammarLesson, listGrammarTopics } from "@/lib/api/endpoints";
import type { GrammarLesson } from "@/lib/api/types";
import { toBanglaDigits } from "@/lib/learner/logic";
import { learner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";

export default function GrammarLessonPage() {
  const { slug } = useParams<{ slug: string }>();
  const lesson = useQuery({ queryKey: ["grammar-lesson", slug], queryFn: () => getGrammarLesson(slug) });
  const topics = useQuery({ queryKey: ["grammar-topics", undefined], queryFn: () => listGrammarTopics({}) });
  const list = topics.data?.items ?? [];
  const at = list.findIndex((topic) => topic.slug === slug);
  const next = at >= 0 ? list[at + 1] : undefined;

  return (
    <div className="pb-24">
      <Link href="/grammar" className="mb-6 inline-flex items-center gap-2 font-semibold text-ink-soft hover:text-ink">
        <ArrowLeft className="size-4" aria-hidden />
        All grammar
      </Link>
      {lesson.isPending ? <LoadingBlock /> : null}
      {lesson.error ? <ErrorBlock error={lesson.error} /> : null}
      {lesson.data === null ? (
        <EmptyBlock action={<Link href="/grammar" className="btn btn-ink">See all lessons</Link>}>This lesson isn’t ready yet.</EmptyBlock>
      ) : null}
      {lesson.data && (lesson.data.locked || !Array.isArray(lesson.data.rules)) ? (
        <ProUnlockCard title={lesson.data.title} />
      ) : lesson.data ? (
        <Lesson key={lesson.data.slug} lesson={lesson.data} nextSlug={next?.locked ? undefined : next?.slug} nextTitle={next?.title} />
      ) : null}
    </div>
  );
}

function Lesson({ lesson, nextSlug, nextTitle }: { lesson: GrammarLesson; nextSlug?: string; nextTitle?: string }) {
  return (
    <article className="max-w-[44rem]">
      <p className="text-sm text-ink-soft">{lesson.level}</p>
      <h1 lang="en" className="matra mt-2 text-h1">{lesson.title}</h1>
      <p className="mt-1 text-h3 text-ink-soft">{lesson.bnTitle}</p>
      <p className="mt-4 text-[1.08rem]">{lesson.intro}</p>

      <section aria-labelledby="rules" className="mt-8">
        <h2 id="rules" className="text-h2">The rule</h2>
        <ol className="mt-3 space-y-3">
          {(lesson.rules ?? []).map((rule, i) => (
            <li key={i} className="grid grid-cols-[1.75rem_1fr] gap-2">
              <span className="grid size-7 place-items-center rounded-full bg-ink text-sm font-bold text-paper">{i + 1}</span>
              <div>
                <p lang="en" className="font-semibold">{rule.en}</p>
                <p className="text-ink-soft">{rule.bn}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="examples" className="mt-8">
        <h2 id="examples" className="text-h2">Examples</h2>
        <ul className="mt-3 divide-y divide-mist border-y border-mist">
          {(lesson.examples ?? []).map((example, i) => (
            <li key={i} className="flex items-start gap-3 py-3">
              <div className="flex-1">
                <p lang="en" className="font-phrase text-[1.1rem]">{example.en}</p>
                <p className="text-sm text-ink-soft">{example.bn}</p>
              </div>
              <ListenButton text={example.en} />
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="mistakes" className="mt-8">
        <h2 id="mistakes" className="text-h2">Mistakes Bangla speakers make</h2>
        <ul className="mt-3 space-y-3">
          {(lesson.mistakes ?? []).map((mistake, i) => (
            <li key={i} className="sheet p-4">
              <p lang="en" className="font-phrase text-ink-soft">
                <span className="decoration-redpen decoration-[3px] [text-decoration-line:line-through]">{mistake.wrong}</span>
              </p>
              <p lang="en" className="font-phrase text-[1.1rem] font-semibold">{mistake.right}</p>
              <p className="mt-1 text-sm text-ink-soft">{mistake.bnWhy}</p>
            </li>
          ))}
        </ul>
      </section>

      <Quiz lesson={lesson} />

      {nextSlug ? (
        <Link href={`/grammar/${nextSlug}`} className="btn btn-quiet mt-8">
          Next lesson: <span lang="en" className="ml-1">{nextTitle}</span>
        </Link>
      ) : null}
    </article>
  );
}

function Quiz({ lesson }: { lesson: GrammarLesson }) {
  const [picked, setPicked] = useState<Record<number, string>>({});
  const answered = Object.keys(picked).length;
  const quiz = lesson.quiz ?? [];
  const score = quiz.filter((question, i) => picked[i] === question.answer).length;
  const done = quiz.length > 0 && answered === quiz.length;

  return (
    <section aria-labelledby="check" className="mt-10 rounded-sheet bg-ink p-5 text-paper sm:p-6 dark:bg-sheet dark:text-ink">
      <h2 id="check" className="text-h2">Check yourself</h2>
      <ol className="mt-4 space-y-6">
        {quiz.map((question, i) => {
          const choice = picked[i];
          return (
            <li key={i}>
              <p lang="en" className="font-phrase text-[1.1rem]">
                {i + 1}. {question.prompt}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {question.options.map((option) => {
                  const isAnswer = option === question.answer;
                  const chosen = choice === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      disabled={!!choice}
                      onClick={() => {
                        const nextPicked = { ...picked, [i]: option };
                        setPicked(nextPicked);
                        if (Object.keys(nextPicked).length === lesson.quiz.length) {
                          const final = lesson.quiz.filter((q, k) => nextPicked[k] === q.answer).length;
                          learner.finishGrammar(lesson.slug, final, lesson.quiz.length);
                        }
                      }}
                      className={cn(
                        "inline-flex min-h-10 items-center gap-1.5 rounded-full px-4 font-semibold",
                        !choice && "bg-paper/10 hover:bg-paper/20 dark:bg-mist/60",
                        choice && isAnswer && "bg-leaf text-paper",
                        chosen && !isAnswer && "bg-redpen text-paper",
                        choice && !isAnswer && !chosen && "opacity-50",
                      )}
                    >
                      {choice && isAnswer ? <Check className="size-4" aria-hidden /> : null}
                      {chosen && !isAnswer ? <X className="size-4" aria-hidden /> : null}
                      <span lang="en">{option}</span>
                    </button>
                  );
                })}
              </div>
            </li>
          );
        })}
      </ol>
      {done ? (
        <p className="mt-6 text-h3" aria-live="polite">
          {toBanglaDigits(score)}/{toBanglaDigits(lesson.quiz.length)} সঠিক.{" "}
          {score === lesson.quiz.length ? "Perfect." : "Read the rule again and try the examples aloud."}
        </p>
      ) : null}
    </section>
  );
}
