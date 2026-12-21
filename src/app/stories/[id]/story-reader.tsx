"use client";

import { Bookmark, BookmarkCheck, Check, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { ListenButton } from "@/components/listen-button";
import { StressDots } from "@/features/learn/cards";
import type { Story, Word } from "@/lib/api/types";
import { speak } from "@/lib/audio/speak";
import { toBanglaDigits } from "@/lib/learner/logic";
import { learner, useLearner } from "@/lib/learner/store";
import { type QuizQuestion, buildStoryQuiz, parseParagraph, storyWordIds } from "@/lib/vocab/story";
import { cn } from "@/lib/utils";

export function StoryReader({ story, words }: { story: Story; words: Word[] }) {
  const state = useLearner();
  const byId = useMemo(() => new Map(words.map((word) => [word.id, word])), [words]);
  const ids = useMemo(() => storyWordIds(story).filter((id) => byId.has(id)), [story, byId]);
  const [open, setOpen] = useState<string | null>(null);
  const [seen, setSeen] = useState<Set<string>>(new Set());
  const [quizOn, setQuizOn] = useState(false);
  const [startedAt] = useState(() => Date.now());
  const quizRef = useRef<HTMLElement>(null);

  const openWord = (id: string) => {
    setOpen(id);
    setSeen((current) => new Set(current).add(id));
    const word = byId.get(id);
    if (word) void speak(word.lemma, { audioUrl: word.audioUrl });
  };

  return (
    <div className="pb-40">
      <header className="mb-8">
        <p className="text-sm text-ink-soft">
          {story.series ? `${story.series.bnTitle}, chapter ${story.series.chapter}. ` : ""}
          {story.level}, {story.minutes} min read
        </p>
        <h1 className="matra mt-2 font-phrase text-[clamp(2rem,1.5rem+2.5vw,3rem)] leading-tight">{story.bnTitle}</h1>
        <p lang="en" className="mt-1 text-ink-soft">{story.title}</p>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <ol className="flex gap-1.5" aria-label={`${seen.size} of ${ids.length} words opened`}>
            {ids.map((id) => (
              <li key={id} className={cn("size-2.5 rounded-full", seen.has(id) ? "bg-leaf" : "bg-mist")} />
            ))}
          </ol>
          <span className="text-sm text-ink-soft">
            {seen.size === 0 ? "Tap an underlined word to see what it means." : `${seen.size} of ${ids.length} words opened`}
          </span>
        </div>
      </header>

      <article className="max-w-[34rem] space-y-6 font-phrase text-[1.22rem] leading-[1.95]">
        {(story.paragraphs ?? []).map((paragraph, p) => (
          <p key={p}>
            {parseParagraph(paragraph).map((segment, i) =>
              segment.kind === "text" ? (
                <span key={i}>{segment.text}</span>
              ) : (
                <button
                  key={i}
                  type="button"
                  lang="en"
                  onClick={() => openWord(segment.wordId)}
                  data-seen={seen.has(segment.wordId)}
                  aria-label={`${segment.text}: show meaning`}
                  aria-expanded={open === segment.wordId}
                  className="story-word"
                >
                  {segment.text}
                </button>
              ),
            )}
          </p>
        ))}
      </article>

      {!quizOn && !state.stories[story.id]?.finished ? (
        <div className="mt-12 max-w-[34rem] border-t border-mist pt-8">
          <p className="text-h3">শেষ! Now check yourself.</p>
          <p className="text-ink-soft">{ids.length} quick questions about the words in this story.</p>
          <button
            type="button"
            onClick={() => {
              setOpen(null);
              setQuizOn(true);
              window.setTimeout(() => quizRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
            }}
            className="btn btn-ink mt-4"
          >
            Start the check
          </button>
        </div>
      ) : null}

      {quizOn || state.stories[story.id]?.finished ? (
        <section ref={quizRef} aria-labelledby="quiz" className="mt-12 max-w-2xl scroll-mt-24 border-t border-mist pt-8">
          <h2 id="quiz" className="text-h2">Check yourself</h2>
          <Quiz
            story={story}
            byId={byId}
            minutes={() => Math.max(1, Math.round((Date.now() - startedAt) / 60_000))}
          />
        </section>
      ) : null}

      {open && byId.get(open) ? <WordSheet word={byId.get(open)!} onClose={() => setOpen(null)} /> : null}
    </div>
  );
}

/** Bottom sheet with the word's sound, meaning and memory hook. */
function WordSheet({ word, onClose }: { word: Word; onClose: () => void }) {
  const state = useLearner();
  const saved = !!state.saved[word.id];
  const closeRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, word.id]);

  return (
    <div
      role="dialog"
      aria-label={`${word.lemma}: meaning`}
      className="fixed inset-x-0 bottom-0 z-30 px-3 pb-[calc(env(safe-area-inset-bottom)+5.25rem)] lg:pb-6 lg:pl-[15rem]"
    >
      <div key={word.id} className="animate-card-in mx-auto max-w-xl rounded-sheet bg-sheet p-5 shadow-[0_-1px_0_var(--mist),0_18px_50px_-12px_rgb(27_36_89/0.35)] ring-1 ring-mist">
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <p className="flex flex-wrap items-baseline gap-x-3">
              <span lang="en" className="text-phrase text-[1.9rem] leading-tight">{word.lemma}</span>
              {word.banglaPronunciation ? <span className="text-ink-soft">“{word.banglaPronunciation}”</span> : null}
              {word.stress ? <StressDots stress={word.stress} /> : null}
            </p>
            {word.meanings?.[0]?.bnMeaning ? (
              <p className="text-lg font-semibold">{word.meanings[0].bnMeaning}</p>
            ) : word.locked ? (
              <p className="mt-1 text-sm text-ink-soft">Pro word — upgrade to Pro to unlock full meanings &amp; memory hooks.</p>
            ) : null}
          </div>
          <ListenButton text={word.lemma} audioUrl={word.audioUrl} />
          <button ref={closeRef} type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-mist/60" aria-label="Close">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        {word.chunks?.[0] ? (
          <p className="mt-2 text-ink-soft">
            <span lang="en" className="font-phrase text-ink">{word.chunks[0].en}</span>: {word.chunks[0].bn}
          </p>
        ) : null}
        {word.bnHook ? <p className="mt-3 rounded-control bg-marigold-wash px-3 py-2 text-[0.95rem]">{word.bnHook}</p> : null}
        {word.locked && !word.meanings?.length ? (
          <Link href="/pricing" className="btn btn-marigold mt-4 min-h-10">
            Unlock with Pro · ৳100/mo
          </Link>
        ) : (
          <button
            type="button"
            onClick={() => learner.toggleSaved(word.id, word.lemma, word.meanings?.[0]?.bnMeaning ?? "", "story")}
            aria-pressed={saved}
            className={cn("btn mt-4 min-h-10", saved ? "bg-leaf-wash text-leaf" : "btn-quiet")}
          >
            {saved ? <BookmarkCheck className="size-4" aria-hidden /> : <Bookmark className="size-4" aria-hidden />}
            {saved ? "In your words" : "Save to my words"}
          </button>
        )}
      </div>
    </div>
  );
}

function Quiz({ story, byId, minutes }: { story: Story; byId: Map<string, Word>; minutes: () => number }) {
  const state = useLearner();
  const questions = useMemo(() => buildStoryQuiz(story, byId), [story, byId]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [index, setIndex] = useState(0);
  const [retake, setRetake] = useState(false);
  const finished = state.stories[story.id]?.finished && !retake && index === 0 && Object.keys(answers).length === 0;
  const done = index >= questions.length;
  const score = questions.filter((question, i) => answers[i] === question.answer).length;
  const ids = storyWordIds(story).filter((id) => byId.has(id));
  const unsaved = ids.filter((id) => !state.saved[id]);

  if (finished || done) {
    const result = done ? { score, total: questions.length } : state.stories[story.id];
    return (
      <div className="mt-4 animate-card-in">
        <p className="text-h1">
          {toBanglaDigits(result?.score ?? 0)}/{toBanglaDigits(result?.total ?? 0)} <span className="text-h3 font-normal">সঠিক</span>
        </p>
        {done ? (
          <ul className="mt-4 space-y-2">
            {questions.map((question, i) => {
              const right = answers[i] === question.answer;
              const word = byId.get(question.wordId);
              return (
                <li key={i} className="flex items-baseline gap-2">
                  {right ? <Check className="size-4 shrink-0 text-leaf" aria-label="Right" /> : <X className="size-4 shrink-0 text-redpen" aria-label="Wrong" />}
                  <span lang="en" className="font-phrase font-semibold">{word?.lemma}</span>
                  <span className="text-ink-soft">{word?.meanings?.[0]?.bnMeaning ?? ""}</span>
                </li>
              );
            })}
          </ul>
        ) : null}
        <div className="mt-6 flex flex-wrap gap-3">
          {unsaved.length > 0 ? (
            <button
              type="button"
              onClick={() =>
                learner.saveMany(
                  unsaved.map((id) => ({ id, lemma: byId.get(id)!.lemma, bn: byId.get(id)?.meanings?.[0]?.bnMeaning ?? "" })),
                  "story",
                )
              }
              className="btn btn-ink"
            >
              Add {unsaved.length === ids.length ? "all" : "the other"} {unsaved.length} words to my reviews
            </button>
          ) : (
            <p className="font-semibold text-leaf">All {ids.length} words are in your reviews.</p>
          )}
          {!done ? (
            <button type="button" onClick={() => setRetake(true)} className="btn btn-quiet">Check again</button>
          ) : null}
          {story.series && story.series.chapter < 10 ? (
            <Link href={`/stories/${story.series.id}-${story.series.chapter + 1}`} className="btn btn-quiet">
              Next chapter
            </Link>
          ) : (
            <Link href="/stories" className="btn btn-quiet">Next story</Link>
          )}
        </div>
      </div>
    );
  }

  const question = questions[index];
  const picked = answers[index];
  return (
    <div className="mt-4">
      <p className="text-sm font-semibold text-ink-soft">
        {index + 1} of {questions.length}
      </p>
      <QuestionView
        key={index}
        question={question}
        picked={picked}
        onPick={(option) => {
          if (picked) return;
          setAnswers((current) => ({ ...current, [index]: option }));
        }}
      />
      {picked ? (
        <button
          type="button"
          autoFocus
          onClick={() => {
            const next = index + 1;
            if (next >= questions.length) {
              const final = questions.filter((q, i) => (i === index ? picked : answers[i]) === q.answer).length;
              learner.finishStory(story.id, final, questions.length, minutes());
            }
            setIndex(next);
          }}
          className="btn btn-ink mt-5"
        >
          {index + 1 === questions.length ? "See my score" : "Next"}
        </button>
      ) : null}
    </div>
  );
}

function QuestionView({ question, picked, onPick }: { question: QuizQuestion; picked?: string; onPick: (option: string) => void }) {
  return (
    <div className="sheet mt-2 animate-card-in p-5">
      {question.kind === "meaning" ? (
        <p className="text-lg">
          গল্পে <span lang="en" className="font-phrase font-semibold">{question.prompt}</span> মানে কী ছিল?
        </p>
      ) : (
        <p className="font-phrase text-lg leading-relaxed">
          {question.before}
          <span className="mx-1 inline-block min-w-20 border-b-2 border-dashed border-ink-soft">
            {picked ? <span lang="en" className="font-semibold">{question.answer}</span> : " "}
          </span>
          {question.after}
        </p>
      )}
      <ul className="mt-4 grid gap-2 sm:grid-cols-2">
        {question.options.map((option) => {
          const isAnswer = option === question.answer;
          return (
            <li key={option}>
              <button
                type="button"
                onClick={() => onPick(option)}
                disabled={!!picked}
                lang={question.kind === "gap" ? "en" : "bn"}
                className={cn(
                  "min-h-12 w-full rounded-control px-4 text-left transition-colors",
                  question.kind === "gap" && "font-phrase text-lg",
                  !picked && "shadow-[inset_0_0_0_1.5px_var(--mist)] hover:shadow-[inset_0_0_0_1.5px_var(--ink)]",
                  picked && isAnswer && "bg-leaf-wash text-leaf shadow-[inset_0_0_0_2px_var(--leaf)]",
                  picked && option === picked && !isAnswer && "bg-redpen-wash text-redpen",
                  picked && option !== picked && !isAnswer && "opacity-45",
                )}
              >
                {option}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
