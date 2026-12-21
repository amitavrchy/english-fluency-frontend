"use client";

import { Check, Eye, Lightbulb, Volume2, X } from "lucide-react";
import { type FormEvent, type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { ListenButton } from "@/components/listen-button";
import type { Word } from "@/lib/api/types";
import { speak } from "@/lib/audio/speak";
import type { Recall } from "@/lib/learner/logic";
import { type Verdict, checkAnswer, markLetters } from "@/lib/vocab/answer";
import { cn } from "@/lib/utils";

export interface CardWord {
  id: string;
  lemma: string;
  bn: string;
  entry?: Word;
}

/** null = the card isn't graded (meet, compare). */
export type CardDone = (recall: Recall | null) => void;

/* ---------- shared pieces ---------- */

export function CardFrame({ label, children, tone }: { label: string; children: ReactNode; tone?: "right" | "wrong" | "close" }) {
  return (
    <div
      className={cn(
        "sheet animate-card-in p-6 sm:p-8",
        tone === "right" && "shadow-[inset_0_0_0_2px_var(--leaf)]",
        tone === "close" && "shadow-[inset_0_0_0_2px_var(--marigold)]",
        tone === "wrong" && "animate-nudge shadow-[inset_0_0_0_2px_var(--redpen)]",
      )}
    >
      <p className="text-sm font-semibold text-ink-soft">{label}</p>
      {children}
    </div>
  );
}

function Note({ title, children, tone = "marigold" }: { title: string; children: ReactNode; tone?: "marigold" | "redpen" | "mist" }) {
  return (
    <div
      className={cn(
        "rounded-control px-4 py-3",
        tone === "marigold" && "bg-marigold-wash",
        tone === "redpen" && "bg-redpen-wash",
        tone === "mist" && "bg-paper",
      )}
    >
      <p className="text-sm font-semibold">{title}</p>
      <p className="text-[0.98rem]">{children}</p>
    </div>
  );
}

/** Stress pattern drawn as dots: big dot on the stressed syllable. */
export function StressDots({ stress }: { stress?: string }) {
  if (!stress) return null;
  const parts = stress.split("-");
  return (
    <span className="inline-flex items-center gap-1.5" aria-label={`Stress: ${stress}`} title={stress}>
      {parts.map((part, i) => (
        <span
          key={i}
          aria-hidden
          className={cn("rounded-full bg-ink", part === part.toUpperCase() && /[A-Z]/.test(part) ? "size-3" : "size-1.5 opacity-50")}
        />
      ))}
    </span>
  );
}

function useEnter(handler: () => void, enabled: boolean) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Enter" && !(event.target instanceof HTMLInputElement)) {
        event.preventDefault();
        ref.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [enabled]);
}

function useNumberKeys(count: number, handler: (index: number) => void, enabled: boolean) {
  const ref = useRef(handler);
  useEffect(() => {
    ref.current = handler;
  });
  useEffect(() => {
    if (!enabled) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      const n = Number(event.key);
      if (n >= 1 && n <= count) ref.current(n - 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [count, enabled]);
}

function ContinueButton({ onClick, label = "Continue" }: { onClick: () => void; label?: string }) {
  return (
    <button type="button" onClick={onClick} className="btn btn-ink mt-6 w-full sm:w-auto" autoFocus>
      {label}
      <span className="kbd ml-1 hidden sm:inline-grid">↵</span>
    </button>
  );
}

function WordDetails({ word }: { word: CardWord }) {
  const entry = word.entry;
  return (
    <div className="mt-5 space-y-3">
      {entry?.chunks?.length ? (
        <div>
          <p className="text-sm font-semibold text-ink-soft">Use it like this</p>
          <ul className="mt-1.5 space-y-1.5">
            {entry.chunks.map((chunk) => (
              <li key={chunk.en} className="flex items-baseline justify-between gap-3 border-b border-mist pb-1.5 last:border-0">
                <span lang="en" className="font-phrase text-[1.05rem]">{chunk.en}</span>
                <span className="text-right text-sm text-ink-soft">{chunk.bn}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {entry?.examples?.[0] ? (
        <div className="flex items-start gap-3">
          <div className="flex-1">
            <p lang="en" className="font-phrase text-[1.05rem]">{entry.examples[0].en}</p>
            <p className="text-sm text-ink-soft">{entry.examples[0].bn}</p>
          </div>
          <ListenButton text={entry.examples[0].en} label="Listen to the example" />
        </div>
      ) : null}
      {!entry?.examples?.length && entry?.context?.bn ? (
        <p className="font-phrase text-[1.05rem] text-ink-soft">“{entry.context.bn}”</p>
      ) : null}
      {entry?.bnHook ? <Note title="মনে রাখার কৌশল">{entry.bnHook}</Note> : null}
      {entry?.soundTrap ? <Note title="উচ্চারণে সাবধান" tone="redpen">{entry.soundTrap}</Note> : null}
      {entry?.bnLearnerNote ? <Note title="খেয়াল করুন" tone="mist">{entry.bnLearnerNote}</Note> : null}
    </div>
  );
}

/* ---------- meet: sound before spelling ---------- */

export function MeetCard({ word, onDone }: { word: CardWord; onDone: CardDone }) {
  const [spelled, setSpelled] = useState(false);
  const entry = word.entry;
  const listen = () => speak(word.lemma, { audioUrl: entry?.audioUrl });
  useEffect(() => {
    void speak(word.lemma, { audioUrl: word.entry?.audioUrl });
  }, [word]);
  useEnter(() => (spelled ? onDone(null) : setSpelled(true)), true);

  return (
    <CardFrame label="New word: listen first">
      <p className="mt-4 text-[clamp(1.6rem,1.2rem+1.8vw,2.2rem)] font-bold leading-tight">{word.bn}</p>
      {entry?.meanings?.[0]?.enDefinition ? <p lang="en" className="text-ink-soft">{entry.meanings[0].enDefinition}</p> : null}

      <div className="mt-6 flex items-center gap-4 rounded-sheet bg-paper p-4">
        <button
          type="button"
          onClick={listen}
          className="grid size-14 shrink-0 place-items-center rounded-full bg-marigold text-on-marigold"
          aria-label={`Listen to ${word.lemma}`}
        >
          <Volume2 className="size-6" aria-hidden />
        </button>
        <div className="min-w-0 flex-1">
          {spelled ? (
            <p lang="en" className="text-phrase text-[2rem] leading-tight">{word.lemma}</p>
          ) : (
            <p className="text-2xl font-semibold">“{entry?.banglaPronunciation ?? "…"}”</p>
          )}
          <p className="flex flex-wrap items-center gap-3 text-ink-soft">
            {spelled && entry?.banglaPronunciation ? <span>“{entry.banglaPronunciation}”</span> : null}
            {entry?.ipa ? <span lang="en">{entry.ipa}</span> : null}
            <StressDots stress={entry?.stress} />
          </p>
        </div>
      </div>

      {spelled ? (
        <>
          <WordDetails word={word} />
          <ContinueButton onClick={() => onDone(null)} label="Got it" />
        </>
      ) : (
        <>
          <p className="mt-3 text-sm text-ink-soft">Say it out loud twice before you see the spelling. Sound first stops spelling-pronunciation.</p>
          <button type="button" onClick={() => setSpelled(true)} className="btn btn-quiet mt-5">
            <Eye className="size-4" aria-hidden />
            Show the spelling
          </button>
        </>
      )}
    </CardFrame>
  );
}

/* ---------- choice ---------- */

export function ChoiceCard({ word, options, onDone }: { word: CardWord; options: string[]; onDone: CardDone }) {
  const [picked, setPicked] = useState<string | null>(null);
  const correct = picked === word.lemma;
  const pick = (option: string) => {
    if (picked) return;
    setPicked(option);
    void speak(word.lemma, { audioUrl: word.entry?.audioUrl });
  };
  useNumberKeys(options.length, (i) => pick(options[i]), !picked);
  useEnter(() => onDone(correct ? "good" : "again"), !!picked);

  return (
    <CardFrame label="Which English word means…" tone={picked ? (correct ? "right" : "wrong") : undefined}>
      <p className="mt-4 text-[clamp(1.6rem,1.2rem+1.8vw,2.2rem)] font-bold leading-tight">{word.bn}</p>
      <ul className="mt-6 grid gap-2 sm:grid-cols-2">
        {options.map((option, i) => {
          const isAnswer = option === word.lemma;
          return (
            <li key={option}>
              <button
                type="button"
                onClick={() => pick(option)}
                disabled={!!picked}
                className={cn(
                  "flex min-h-14 w-full items-center gap-3 rounded-control px-4 text-left font-phrase text-lg transition-colors",
                  !picked && "shadow-[inset_0_0_0_1.5px_var(--mist)] hover:shadow-[inset_0_0_0_1.5px_var(--ink)]",
                  picked && isAnswer && "bg-leaf-wash text-leaf shadow-[inset_0_0_0_2px_var(--leaf)]",
                  picked && option === picked && !isAnswer && "bg-redpen-wash text-redpen line-through decoration-2",
                  picked && option !== picked && !isAnswer && "opacity-45",
                )}
              >
                <span className="kbd hidden font-sans sm:inline-grid">{i + 1}</span>
                <span lang="en">{option}</span>
                {picked && isAnswer ? <Check className="ml-auto size-5" aria-hidden /> : null}
              </button>
            </li>
          );
        })}
      </ul>
      {picked ? (
        <div aria-live="polite">
          <p className={cn("mt-5 font-semibold", correct ? "text-leaf" : "text-redpen")}>
            {correct ? "Right." : `It's “${word.lemma}”. It'll come back soon.`}
          </p>
          {word.entry?.chunks?.[0] ? (
            <p className="mt-1 text-ink-soft">
              Most often: <span lang="en" className="font-phrase text-ink">{word.entry.chunks[0].en}</span> ({word.entry.chunks[0].bn})
            </p>
          ) : null}
          <ContinueButton onClick={() => onDone(correct ? "good" : "again")} />
        </div>
      ) : null}
    </CardFrame>
  );
}

/* ---------- typed answers (gap and type) ---------- */

function TypedAnswer({
  expected,
  onChecked,
  hint,
  checked,
}: {
  expected: string;
  onChecked: (verdict: Verdict, usedHint: boolean, typed: string) => void;
  hint: string;
  checked: { verdict: Verdict; typed: string } | null;
}) {
  const [value, setValue] = useState("");
  const [usedHint, setUsedHint] = useState(false);
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!value.trim()) return;
    onChecked(checkAnswer(value, expected).verdict, usedHint, value);
  };

  if (checked) {
    const marks = markLetters(checked.typed, expected);
    return (
      <div aria-live="polite" className="mt-5">
        <p lang="en" className="text-phrase text-[1.75rem] tracking-wide" aria-label={expected}>
          {marks.map((mark, i) => (
            <span
              key={i}
              className={cn(
                mark.state === "ok" && (checked.verdict === "right" ? "text-leaf" : "text-ink"),
                mark.state === "wrong" && "rounded bg-redpen-wash text-redpen",
                mark.state === "missing" && "rounded bg-marigold-wash underline decoration-marigold decoration-2",
              )}
            >
              {mark.char}
            </span>
          ))}
        </p>
        {checked.verdict !== "right" ? (
          <p className="mt-1 text-sm text-ink-soft">
            You typed <span lang="en" className="font-semibold text-ink line-through decoration-redpen">{checked.typed}</span>
            {checked.verdict === "close" ? ". So close: just a spelling slip, so it counts as hard." : "."}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="mt-5">
      <div className="flex gap-2">
        <label className="sr-only" htmlFor="answer">Your answer</label>
        <input
          id="answer"
          autoFocus
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          lang="en"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder={usedHint ? `${hint}…` : "Type the English word"}
          className="min-h-13 min-w-0 flex-1 rounded-control bg-paper px-4 font-phrase text-xl outline-none shadow-[inset_0_0_0_1.5px_var(--mist)] focus:shadow-[inset_0_0_0_2px_var(--ink)]"
        />
        <button type="submit" className="btn btn-ink">Check</button>
      </div>
      {!usedHint ? (
        <button type="button" onClick={() => setUsedHint(true)} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-soft hover:text-ink">
          <Lightbulb className="size-4" aria-hidden />
          Show the first letter
        </button>
      ) : (
        <p className="mt-3 text-sm text-ink-soft">Starts with “{hint}”. With a hint it counts as hard.</p>
      )}
    </form>
  );
}

const verdictRecall = (verdict: Verdict, usedHint: boolean): Recall =>
  verdict === "wrong" ? "again" : verdict === "close" || usedHint ? "hard" : "good";

export function GapCard({ word, onDone }: { word: CardWord; onDone: CardDone }) {
  const example = word.entry?.examples?.[0];
  const [checked, setChecked] = useState<{ verdict: Verdict; typed: string; recall: Recall } | null>(null);
  const parts = useMemo(() => {
    if (!example) return null;
    const at = example.en.toLowerCase().indexOf(example.answer.toLowerCase());
    return at === -1 ? null : { before: example.en.slice(0, at), after: example.en.slice(at + example.answer.length) };
  }, [example]);
  useEnter(() => checked && onDone(checked.recall), !!checked);
  if (!example || !parts) return <TypeCard word={word} onDone={onDone} />;

  return (
    <CardFrame label="Fill the gap" tone={checked ? (checked.verdict === "right" ? "right" : checked.verdict) : undefined}>
      <p lang="en" className="text-phrase mt-4 text-[1.45rem] leading-relaxed">
        {parts.before}
        {checked ? (
          <span className={cn("rounded px-1", checked.verdict === "wrong" ? "bg-redpen-wash" : "bg-leaf-wash")}>{example.answer}</span>
        ) : (
          <span className="inline-block min-w-24 border-b-2 border-dashed border-ink-soft align-baseline">&nbsp;</span>
        )}
        {parts.after}
      </p>
      <p className="mt-1 text-ink-soft">{example.bn}</p>
      <TypedAnswer
        expected={example.answer}
        hint={example.answer.charAt(0)}
        checked={checked}
        onChecked={(verdict, usedHint, typed) => {
          setChecked({ verdict, typed, recall: verdictRecall(verdict, usedHint) });
          void speak(example.en);
        }}
      />
      {checked ? <ContinueButton onClick={() => onDone(checked.recall)} /> : null}
    </CardFrame>
  );
}

export function TypeCard({ word, onDone }: { word: CardWord; onDone: CardDone }) {
  const [checked, setChecked] = useState<{ verdict: Verdict; typed: string; recall: Recall } | null>(null);
  useEnter(() => checked && onDone(checked.recall), !!checked);
  return (
    <CardFrame label="Write it in English" tone={checked ? (checked.verdict === "right" ? "right" : checked.verdict) : undefined}>
      <p className="mt-4 text-[clamp(1.6rem,1.2rem+1.8vw,2.2rem)] font-bold leading-tight">{word.bn}</p>
      {word.entry?.partOfSpeech ? <p className="text-ink-soft">{word.entry.partOfSpeech.toLowerCase()}</p> : null}
      <TypedAnswer
        expected={word.lemma}
        hint={word.lemma.charAt(0)}
        checked={checked}
        onChecked={(verdict, usedHint, typed) => {
          setChecked({ verdict, typed, recall: verdictRecall(verdict, usedHint) });
          void speak(word.lemma, { audioUrl: word.entry?.audioUrl });
        }}
      />
      {checked && word.entry?.chunks?.[0] ? (
        <p className="mt-2 text-ink-soft">
          Use it as: <span lang="en" className="font-phrase text-ink">{word.entry.chunks[0].en}</span>
        </p>
      ) : null}
      {checked ? <ContinueButton onClick={() => onDone(checked.recall)} /> : null}
    </CardFrame>
  );
}

/* ---------- say it aloud ---------- */

const selfRatings: { recall: Recall; label: string; bn: string; tone: string }[] = [
  { recall: "again", label: "Couldn't", bn: "পারিনি", tone: "bg-redpen-wash text-redpen" },
  { recall: "hard", label: "Slowly", bn: "ধীরে পেরেছি", tone: "bg-marigold-wash" },
  { recall: "good", label: "Got it", bn: "পেরেছি", tone: "bg-leaf-wash text-leaf" },
  { recall: "easy", label: "Instantly", bn: "সাথে সাথে", tone: "bg-ink text-paper" },
];

export function SayCard({ word, onDone }: { word: CardWord; onDone: CardDone }) {
  const [shown, setShown] = useState(false);
  useEnter(() => setShown(true), !shown);
  useNumberKeys(4, (i) => onDone(selfRatings[i].recall), shown);
  return (
    <CardFrame label="Say it out loud, then check">
      <p className="mt-4 text-[clamp(1.6rem,1.2rem+1.8vw,2.2rem)] font-bold leading-tight">{word.bn}</p>
      {word.entry?.chunks?.[0] ? <p className="text-ink-soft">Try it in a phrase: {word.entry.chunks[0].bn}</p> : null}
      {shown ? (
        <>
          <div className="mt-5 flex items-center gap-3 border-t border-mist pt-5">
            <div className="flex-1">
              <p lang="en" className="text-phrase text-[2rem] leading-tight">{word.lemma}</p>
              {word.entry?.chunks?.[0] ? <p lang="en" className="font-phrase text-ink-soft">{word.entry.chunks[0].en}</p> : null}
            </div>
            <ListenButton text={word.lemma} audioUrl={word.entry?.audioUrl} />
          </div>
          <p className="mt-5 text-sm font-semibold text-ink-soft">How did it go?</p>
          <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {selfRatings.map((rating, i) => (
              <button key={rating.recall} type="button" onClick={() => onDone(rating.recall)} className={cn("btn flex-col gap-0 py-2", rating.tone)}>
                <span className="flex items-center gap-1.5">
                  <span className="kbd hidden sm:inline-grid">{i + 1}</span>
                  {rating.label}
                </span>
                <span className="text-xs font-normal opacity-80">{rating.bn}</span>
              </button>
            ))}
          </div>
        </>
      ) : (
        <button type="button" onClick={() => setShown(true)} className="btn btn-ink mt-6 w-full sm:w-auto">
          I said it, show me
          <span className="kbd ml-1 hidden sm:inline-grid">↵</span>
        </button>
      )}
    </CardFrame>
  );
}

/* ---------- compare look-alikes ---------- */

export function CompareCard({ a, b, onDone }: { a: CardWord; b: CardWord; onDone: CardDone }) {
  useEnter(() => onDone(null), true);
  return (
    <CardFrame label="You know both now. Here's the difference">
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {[a, b].map((word) => (
          <div key={word.id} className="rounded-control bg-paper p-4">
            <div className="flex items-center justify-between gap-2">
              <p lang="en" className="text-phrase text-[1.75rem]">{word.lemma}</p>
              <ListenButton text={word.lemma} />
            </div>
            <p className="font-semibold">{word.bn}</p>
            {word.entry?.examples?.[0] ? <p lang="en" className="mt-2 font-phrase text-ink-soft">{word.entry.examples[0].en}</p> : null}
          </div>
        ))}
      </div>
      {a.entry?.compareNote ? <div className="mt-4"><Note title="পার্থক্যটা এক লাইনে">{a.entry.compareNote}</Note></div> : null}
      <ContinueButton onClick={() => onDone(null)} />
    </CardFrame>
  );
}

export function ExitIcon() {
  return <X className="size-5" aria-hidden />;
}
