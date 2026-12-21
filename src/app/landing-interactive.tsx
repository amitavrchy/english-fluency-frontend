"use client";

import {
  BookOpen,
  BookOpenText,
  Check,
  GraduationCap,
  Headphones,
  MessageSquareQuote,
  Mic,
  PencilLine,
  PhoneCall,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Register, StepKind } from "@/lib/api/types";
import { toBanglaDigits } from "@/lib/learner/logic";
import { cn } from "@/lib/utils";

// ---------------------------------------------------------------------------
// Shapes passed from the server. Everything here comes from the real content.
// ---------------------------------------------------------------------------

export interface PreviewStep {
  id: string;
  kind: StepKind;
  title: string;
  done: boolean;
}

export interface PreviewMission {
  id: string;
  title: string;
  bnTitle: string;
  forWhom: string;
  /** Today's plan from the real planner, with the first steps ticked off for the preview. */
  steps: PreviewStep[];
  minutes: number;
}

export interface SayDemoItem {
  query: string;
  /** How the query is written: Bangla, Banglish or English. */
  script: string;
  bn: string;
  situation: string;
  variants: { en: string; register: Register; note?: string }[];
}

const stepIcons: Record<StepKind, typeof Check> = {
  phrases: MessageSquareQuote,
  rehearse: PhoneCall,
  fixes: PencilLine,
  shadow: Headphones,
  words: BookOpen,
  prompt: Mic,
  grammar: GraduationCap,
  story: BookOpenText,
};

const registers: { id: Register; label: string; bn: string }[] = [
  { id: "casual", label: "Casual", bn: "বন্ধুদের সাথে" },
  { id: "polite", label: "Polite", bn: "অফিসে, অপরিচিতদের সাথে" },
  { id: "formal", label: "Formal", bn: "ইন্টারভিউ, ইমেইল, অফিসার" },
];

// ---------------------------------------------------------------------------
// Hero: the countdown card, switchable between real missions.
// ---------------------------------------------------------------------------

export function MissionPreview({
  missions,
  daysLeft,
  topRight,
  bottomLeft,
}: {
  missions: PreviewMission[];
  daysLeft: number;
  /** Decorative cards layered over the countdown card. */
  topRight?: ReactNode;
  bottomLeft?: ReactNode;
}) {
  const [activeId, setActiveId] = useState(missions[0]?.id);
  const switcherRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const group = switcherRef.current;
    const indicator = group?.querySelector<HTMLElement>(".mission-indicator");
    const update = () => {
      const active = group?.querySelector<HTMLElement>('[aria-pressed="true"]');
      if (active && indicator) {
        indicator.style.width = `${active.offsetWidth}px`;
        indicator.style.height = `${active.offsetHeight}px`;
        indicator.style.transform = `translate(${active.offsetLeft}px, ${active.offsetTop}px)`;
      }
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [activeId]);
  const mission = missions.find((item) => item.id === activeId) ?? missions[0];
  if (!mission) return null;
  const doneCount = mission.steps.filter((step) => step.done).length;

  return (
    <div>
      {missions.length > 1 ? (
        <div className="mb-5">
          <p id="try-moment" className="text-sm font-semibold text-ink-soft">
            Pick a moment to preview
          </p>
          <div ref={switcherRef} role="group" aria-labelledby="try-moment" className="relative mt-2 flex flex-wrap gap-1.5">
            <span aria-hidden className="mission-indicator pointer-events-none absolute left-0 top-0 rounded-full bg-ink" />
            {missions.map((item) => {
              const active = item.id === mission.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveId(item.id)}
                  className={cn(
                    "relative rounded-full px-3 py-1.5 text-sm font-semibold transition-colors",
                    active
                      ? "text-paper"
                      : "bg-sheet text-ink shadow-[inset_0_0_0_1.5px_var(--mist)] hover:shadow-[inset_0_0_0_1.5px_var(--ink-soft)]",
                  )}
                >
                  {item.bnTitle}
                  <span className="sr-only"> ({item.title})</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
      <p className="sr-only" aria-live="polite">
        {mission.title}: {daysLeft} days left. Today’s plan takes {mission.minutes} minutes.
      </p>
      <div className="relative">
        <div
          className="sheet relative overflow-hidden p-6 shadow-[0_30px_70px_-30px_color-mix(in_srgb,var(--ink)_55%,transparent)] sm:p-7"
        >
          <span aria-hidden className="absolute inset-x-0 top-0 h-1.5 bg-marigold" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink-soft">{mission.bnTitle}</p>
              <p className="truncate text-xs text-ink-soft/80">{mission.forWhom}</p>
            </div>
            <span className="shrink-0 rounded-full bg-marigold-wash px-2.5 py-1 text-xs font-semibold">মিশন</span>
          </div>
          <p className="mt-2 flex items-baseline gap-2">
            <span
              key={mission.id}
              className="animate-hang block text-[clamp(4rem,3rem+4vw,5.25rem)] font-extrabold leading-none tabular-nums"
              style={{ fontVariationSettings: '"wdth" 75' }}
            >
              {toBanglaDigits(daysLeft)}
            </span>
            <span className="text-lg font-semibold">দিন বাকি</span>
          </p>
          <span aria-hidden className="mt-1 block h-2 w-28 rounded-full bg-marigold" />

          <div className="mt-6 flex items-baseline justify-between gap-3">
            <p className="text-sm font-semibold text-ink-soft">Today, {mission.minutes} minutes</p>
            <p className="text-xs text-ink-soft">
              {doneCount} of {mission.steps.length} done
            </p>
          </div>
          <div aria-hidden className="mt-2 h-1.5 overflow-hidden rounded-full bg-mist">
            <div key={mission.id} className="preview-progress h-full rounded-full bg-marigold" style={{ width: `${mission.steps.length ? doneCount / mission.steps.length * 100 : 0}%` }} />
          </div>
          <ul className="mt-2 space-y-2">
            {mission.steps.map((step, index) => {
              const Icon = stepIcons[step.kind];
              return (
                <li
                  key={`${mission.id}-${step.id}`}
                  className="animate-card-in flex items-center gap-3 rounded-control bg-paper px-3 py-2.5"
                  style={{ animationDelay: `${index * 70}ms` }}
                >
                  <Icon className="size-4 shrink-0 text-ink-soft" aria-hidden />
                  <span
                    className={cn(
                      "min-w-0 flex-1 text-[0.97rem]",
                      step.done ? "text-ink-soft line-through decoration-leaf decoration-2" : "font-semibold",
                    )}
                  >
                    {step.title}
                    {step.done ? <span className="sr-only"> (done)</span> : null}
                  </span>
                  {step.done ? (
                    <span className="grid size-5 shrink-0 place-items-center rounded-full bg-leaf-wash">
                      <Check className="size-3.5 text-leaf" aria-hidden />
                    </span>
                  ) : (
                    <span aria-hidden className="size-5 shrink-0 rounded-full shadow-[inset_0_0_0_1.5px_var(--mist)]" />
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        {topRight}
        {bottomLeft}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Say it: tap a real query, see the real top result in three registers.
// ---------------------------------------------------------------------------

export function SayItDemo({ items }: { items: SayDemoItem[] }) {
  const [index, setIndex] = useState(0);
  const [register, setRegister] = useState<Register>("polite");
  const item = items[index];
  if (!item) return null;
  const variant = item.variants.find((entry) => entry.register === register) ?? item.variants[0];

  return (
    <div className="relative isolate">
      <div aria-hidden className="absolute -inset-4 -z-10 rounded-[2rem] bg-marigold-wash/70 blur-2xl" />
      <div className="sheet p-5 shadow-[0_30px_70px_-34px_color-mix(in_srgb,var(--ink)_50%,transparent)] sm:p-6">
        <p id="say-try" className="text-sm font-semibold text-ink-soft">
          Tap something to say
        </p>
        <div role="group" aria-labelledby="say-try" className="mt-2 flex flex-wrap gap-1.5">
          {items.map((entry, i) => (
            <button
              key={entry.query}
              type="button"
              aria-pressed={i === index}
              onClick={() => setIndex(i)}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold transition-colors",
                i === index
                  ? "bg-marigold text-on-marigold"
                  : "bg-paper text-ink shadow-[inset_0_0_0_1.5px_var(--mist)] hover:shadow-[inset_0_0_0_1.5px_var(--ink-soft)]",
              )}
            >
              {entry.query}
              <span className={cn("text-[0.7rem] font-medium", i === index ? "opacity-80" : "text-ink-soft")}>{entry.script}</span>
            </button>
          ))}
        </div>

        {/* Looks like the real search box on /say. */}
        <div aria-hidden className="mt-4 flex min-h-12 items-center gap-3 rounded-control bg-paper px-4 shadow-[inset_0_0_0_2px_var(--ink)]">
          <Search className="size-4 shrink-0 text-ink-soft" />
          <span key={item.query} className="landing-caret truncate text-[1.05rem]">
            {item.query}
          </span>
        </div>

        <div key={`${item.query}-card`} className="animate-card-in mt-4 rounded-control bg-paper p-4">
          <p className="text-sm text-ink-soft">{item.situation}</p>
          <p className="text-h3">{item.bn}</p>
          <div role="group" aria-label="How formal?" className="relative mt-3 grid grid-cols-3 gap-1 rounded-full bg-sheet p-1 shadow-[inset_0_0_0_1px_var(--mist)]">
            <span aria-hidden className="tone-indicator pointer-events-none absolute bottom-1 top-1 left-1 w-[calc((100%-8px)/3)] rounded-full bg-ink" style={{ transform: `translateX(${registers.findIndex((entry) => entry.id === register) * 100}%)` }} />
            {registers.map((entry) => (
              <button
                key={entry.id}
                type="button"
                aria-pressed={register === entry.id}
                onClick={() => setRegister(entry.id)}
                className={cn(
                  "relative rounded-full px-2 py-1.5 text-sm font-semibold transition-colors",
                  register === entry.id ? "text-paper" : "text-ink-soft hover:text-ink",
                )}
              >
                {entry.label}
              </button>
            ))}
          </div>
          <p key={register} lang="en" className="animate-card-in text-phrase mt-4 min-h-[3em]" aria-live="polite">
            {variant?.en}
          </p>
          <p className="text-sm text-ink-soft">{registers.find((entry) => entry.id === register)?.bn}</p>
          {variant?.note ? <p className="mt-3 border-l-4 border-marigold pl-3 text-[0.95rem]">{variant.note}</p> : null}
        </div>

        <Link
          href="/say"
          className="mt-4 inline-flex items-center gap-1.5 font-semibold text-ink underline decoration-marigold decoration-2 underline-offset-4 hover:decoration-ink"
        >
          Open Say it and type your own
        </Link>
      </div>
    </div>
  );
}
