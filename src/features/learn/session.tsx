"use client";

import { Mic, Square, X } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { Word } from "@/lib/api/types";
import { useRecorder } from "@/lib/audio/use-recorder";
import { type Recall, type SavedWord, dayKey } from "@/lib/learner/logic";
import { learner, useLearner } from "@/lib/learner/store";
import { type SessionCard, buildSession, newWordLimit, pairKey } from "@/lib/vocab/session";
import { cn } from "@/lib/utils";
import { type CardWord, ChoiceCard, CompareCard, GapCard, MeetCard, SayCard, TypeCard } from "./cards";

type Outcome = "right" | "hard" | "wrong" | "seen";

const outcomeOf = (recall: Recall | null): Outcome =>
  recall === null ? "seen" : recall === "again" ? "wrong" : recall === "hard" ? "hard" : "right";

/** Four options: the answer plus look-alike-free distractors, same part of speech first. */
function choiceOptions(word: CardWord, all: Word[]): string[] {
  const avoid = new Set([word.id, ...(word.entry?.confusableWith ?? [])]);
  const pool = all.filter((item) => !avoid.has(item.id));
  const samePos = pool.filter((item) => item.partOfSpeech === word.entry?.partOfSpeech);
  const seed = [...word.id].reduce((h, c) => h + c.charCodeAt(0), 0);
  const pickFrom = (items: Word[]) => items.filter((_, i) => (i + seed) % 3 === 0);
  const picks = [...pickFrom(samePos), ...samePos, ...pool].map((item) => item.lemma);
  const distractors = [...new Set(picks)].filter((lemma) => lemma !== word.lemma).slice(0, 3);
  const options = [word.lemma, ...distractors];
  return options.sort((a, b) => ((a.charCodeAt(0) + seed) % 7) - ((b.charCodeAt(0) + seed) % 7));
}

export function LearnSession({ words }: { words: Word[] }) {
  const state = useLearner();
  const today = dayKey();
  const byId = useMemo(() => new Map(words.map((word) => [word.id, word])), [words]);

  // The plan is frozen when the session starts; grading during the session doesn't reshuffle it.
  const [plan] = useState(() => {
    const saved = Object.values(state.saved);
    return buildSession({ saved, words: byId, today, maxNew: newWordLimit(saved, today), compared: state.compared });
  });
  const [savedAtStart] = useState(state.saved);
  const [index, setIndex] = useState(0);
  const [outcomes, setOutcomes] = useState<Record<string, Outcome>>({});
  const [startedAt] = useState(() => Date.now());

  const cardWord = (id: string): CardWord => {
    const saved: SavedWord | undefined = savedAtStart[id];
    const entry = byId.get(id);
    return { id, lemma: saved?.lemma ?? entry?.lemma ?? id, bn: saved?.bn || entry?.meanings?.[0]?.bnMeaning || "", entry };
  };

  const total = plan.cards.length;
  const card = plan.cards[index];
  const finished = index >= total;

  function done(current: SessionCard, recall: Recall | null) {
    if (recall) learner.review(current.wordId, recall);
    if (current.mode === "compare" && current.otherId) learner.markCompared(pairKey(current.wordId, current.otherId));
    setOutcomes((value) => ({ ...value, [current.key]: outcomeOf(recall) }));
    const next = index + 1;
    if (next >= total) learner.logSessionMinutes(Math.max(1, Math.round((Date.now() - startedAt) / 60_000)));
    setIndex(next);
  }

  if (total === 0) return <EmptySession />;

  return (
    <div className="mx-auto w-full lg:max-w-none">
      {/* Header: exit and a segment per card, coloured by how it went. */}
      <div className="mb-8 flex items-center gap-4">
        <Link href="/vocabulary" className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-mist/60" aria-label="End session">
          <X className="size-5" aria-hidden />
        </Link>
        <ol className="flex flex-1 gap-1" aria-label={`Card ${Math.min(index + 1, total)} of ${total}`}>
          {plan.cards.map((item, i) => {
            const outcome = outcomes[item.key];
            return (
              <li
                key={item.key}
                className={cn(
                  "h-2 flex-1 rounded-full transition-colors duration-300",
                  outcome === "right" && "bg-leaf",
                  outcome === "hard" && "bg-marigold",
                  outcome === "wrong" && "bg-redpen",
                  outcome === "seen" && "bg-ink-soft",
                  !outcome && i === index && "bg-ink",
                  !outcome && i !== index && "bg-mist",
                )}
              />
            );
          })}
        </ol>
        <span className="shrink-0 text-sm font-semibold tabular-nums text-ink-soft">
          {Math.min(index + 1, total)}/{total}
        </span>
      </div>

      {finished ? (
        <Summary plan={plan.cards} outcomes={outcomes} cardWord={cardWord} deferred={plan.deferredIds.length} />
      ) : (
        <div className="deck" data-depth={Math.min(2, total - index - 1)}>
          <CardView key={card.key} card={card} cardWord={cardWord} words={words} onDone={(recall) => done(card, recall)} />
        </div>
      )}
    </div>
  );
}

function CardView({
  card,
  cardWord,
  words,
  onDone,
}: {
  card: SessionCard;
  cardWord: (id: string) => CardWord;
  words: Word[];
  onDone: (recall: Recall | null) => void;
}) {
  const word = cardWord(card.wordId);
  switch (card.mode) {
    case "meet":
      return <MeetCard word={word} onDone={onDone} />;
    case "choice":
      return <ChoiceCard word={word} options={choiceOptions(word, words)} onDone={onDone} />;
    case "gap":
      return <GapCard word={word} onDone={onDone} />;
    case "type":
      return <TypeCard word={word} onDone={onDone} />;
    case "say":
      return <SayCard word={word} onDone={onDone} />;
    case "compare":
      return <CompareCard a={word} b={cardWord(card.otherId ?? "")} onDone={onDone} />;
  }
}

function EmptySession() {
  const state = useLearner();
  const hasSaved = Object.keys(state.saved).length > 0;
  return (
    <div className="mx-auto w-full lg:max-w-none">
      <h1 className="matra text-h1">{hasSaved ? "You’re all caught up." : "Nothing to learn yet."}</h1>
      <p className="mt-3 max-w-[52ch] text-ink-soft">
        {hasSaved
          ? "Every saved word is scheduled for later. Read a story or add your mission’s words to learn something new today."
          : "Add your mission’s words, read a story, or save words from the list. They’ll show up here."}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/vocabulary" className="btn btn-ink">Go to words</Link>
        <Link href="/stories" className="btn btn-quiet">Read a story</Link>
      </div>
    </div>
  );
}

function Summary({
  plan,
  outcomes,
  cardWord,
  deferred,
}: {
  plan: SessionCard[];
  outcomes: Record<string, Outcome>;
  cardWord: (id: string) => CardWord;
  deferred: number;
}) {
  const state = useLearner();
  const today = dayKey();
  const graded = Object.values(outcomes).filter((outcome) => outcome !== "seen");
  const right = graded.filter((outcome) => outcome === "right").length;
  const hard = graded.filter((outcome) => outcome === "hard").length;
  const wrong = graded.filter((outcome) => outcome === "wrong").length;
  const ids = [...new Set(plan.filter((card) => card.mode !== "compare").map((card) => card.wordId))];
  const useIt = ids.find((id) => state.usedIt[id] !== today && cardWord(id).entry);

  return (
    <div className="animate-card-in">
      <h1 className="matra text-h1">Session done.</h1>
      <dl className="mt-6 grid grid-cols-3 gap-4 border-y border-mist py-5">
        {[
          { label: "Remembered", value: right, tone: "text-leaf" },
          { label: "With effort", value: hard, tone: "text-ink" },
          { label: "Coming back soon", value: wrong, tone: "text-redpen" },
        ].map((item) => (
          <div key={item.label}>
            <dt className="text-sm text-ink-soft">{item.label}</dt>
            <dd className={cn("text-h1 tabular-nums", item.tone)}>{item.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-ink-soft">
        Forgotten words come back first next time. Words you knew come back later, just before you’d forget them.
        {deferred > 0 ? ` ${deferred} look-alike word${deferred === 1 ? " was" : "s were"} held back so they don't get mixed up.` : ""}
      </p>
      {useIt ? <UseItToday word={cardWord(useIt)} /> : null}
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/vocabulary" className="btn btn-ink">Back to words</Link>
        <Link href="/stories" className="btn btn-quiet">Read a story</Link>
      </div>
    </div>
  );
}

/** Generation effect: make your own sentence about your own life with today's word. */
function UseItToday({ word }: { word: CardWord }) {
  const recorder = useRecorder();
  const [done, setDone] = useState(false);
  const recording = recorder.status === "recording";
  const chunk = word.entry?.chunks?.[0];
  return (
    <section aria-labelledby="use-it" className="sheet mt-8 p-6">
      <h2 id="use-it" className="text-h3">Use it today</h2>
      <p className="mt-1">
        Say one true sentence about <em>your</em> life with <span lang="en" className="font-phrase font-semibold">{word.lemma}</span>.
        Words you use yourself stick far better than words you only read.
      </p>
      {chunk ? (
        <p className="mt-2 text-ink-soft">
          Start from: <span lang="en" className="font-phrase text-ink">{chunk.en}</span> ({chunk.bn})
        </p>
      ) : null}
      {done ? (
        <p className="mt-4 font-semibold text-leaf">Nice. That one’s yours now.</p>
      ) : (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => (recording ? recorder.stop() : void recorder.start())}
            className={cn("btn", recording ? "bg-redpen text-white" : "btn-quiet")}
          >
            {recording ? <Square className="size-4" aria-hidden /> : <Mic className="size-4" aria-hidden />}
            {recording ? "Stop" : recorder.url ? "Record again" : "Record my sentence"}
          </button>
          <button
            type="button"
            onClick={() => {
              learner.markUsed(word.id);
              setDone(true);
            }}
            className="btn btn-marigold"
          >
            I said it
          </button>
        </div>
      )}
      {recorder.url && !recording ? <audio controls src={recorder.url} className="mt-3 w-full" aria-label="Your sentence" /> : null}
    </section>
  );
}
