"use client";

import { useQuery } from "@tanstack/react-query";
import { BookOpen, BookOpenText, Check, GraduationCap, Headphones, MessageSquareQuote, Mic, PencilLine, PhoneCall } from "lucide-react";
import Link from "next/link";
import { ErrorBlock, LoadingBlock } from "@/components/query-state";
import { MissionPicker } from "@/features/mission-picker";
import { listMissions } from "@/lib/api/endpoints";
import type { Mission, MissionStep, StepKind } from "@/lib/api/types";
import { daysBetween, dayKey, isDue, planForToday, toBanglaDigits } from "@/lib/learner/logic";
import { learner, useHydrated, useLearner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";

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

const formatDate = (key: string) =>
  new Date(`${key}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

export default function TodayPage() {
  const hydrated = useHydrated();
  const state = useLearner();
  const missions = useQuery({ queryKey: ["missions"], queryFn: listMissions });

  if (!hydrated || missions.isPending) return <LoadingBlock />;
  if (missions.error) return <ErrorBlock error={missions.error} />;

  const mission = state.mission ? missions.data.find((item) => item.id === state.mission?.id) : undefined;
  if (!mission || !state.mission) return <Welcome />;

  const today = dayKey();
  const daysLeft = daysBetween(today, state.mission.date);
  if (daysLeft < 0) return <Afterwards mission={mission} />;

  return <Countdown mission={mission} date={state.mission.date} daysLeft={daysLeft} />;
}

function Welcome() {
  return (
    <div>
      <section className="mb-10">
        <h1 className="matra text-display max-w-[16ch]">What’s coming up in your life?</h1>
        <p className="mt-4 max-w-[52ch] text-lg text-ink-soft">
          Pick the day you need English for. We’ll count down to it and give you about ten minutes of practice each day,
          explained in Bangla.
        </p>
        <p className="mt-1 text-ink-soft">কোন দিনের জন্য ইংরেজি দরকার? সেই দিন পর্যন্ত প্রতিদিন ১০ মিনিট।</p>
      </section>
      <MissionPicker />
    </div>
  );
}

function Countdown({ mission, date, daysLeft }: { mission: Mission; date: string; daysLeft: number }) {
  const state = useLearner();
  const today = dayKey();
  const doneToday = Object.entries(state.doneOn).filter(([, day]) => day === today).map(([id]) => id);
  const plan = planForToday(mission, state.doneSteps, daysLeft, state.dailyGoalMinutes, doneToday);
  const allDoneToday = !plan.isRepeat && plan.steps.every((step) => state.doneSteps.includes(step.id));
  const doneCount = (mission.steps ?? []).filter((step) => state.doneSteps.includes(step.id)).length;
  const todayMinutes = state.activity[today]?.minutes ?? 0;
  const goal = state.dailyGoalMinutes;
  const due = Object.values(state.saved).filter((word) => isDue(word, today)).length;

  return (
    <div>
      {/* Hero: the countdown hangs from a marigold matra. */}
      <section aria-labelledby="countdown" className="mb-12">
        <div className="relative pt-4">
          <span aria-hidden className="absolute left-0 top-0 h-3 w-full max-w-md rounded-full bg-marigold" />
          <h1 id="countdown" className="flex flex-wrap items-end gap-x-5 gap-y-1">
            {daysLeft === 0 ? (
              <span className="animate-hang block text-[clamp(4.5rem,3rem+9vw,8.5rem)] font-extrabold leading-[0.9]" style={{ fontVariationSettings: '"wdth" 75' }}>
                আজ
              </span>
            ) : (
              <span
                className="animate-hang block text-[clamp(5.5rem,3rem+14vw,11rem)] font-extrabold leading-[0.85] tabular-nums"
                style={{ fontVariationSettings: '"wdth" 75' }}
              >
                {toBanglaDigits(daysLeft)}
              </span>
            )}
            <span className="mb-2 block max-w-[18ch] text-h2">
              {daysLeft === 0
                ? `Your ${mission.title.toLowerCase()} is today.`
                : `${daysLeft === 1 ? "day" : "days"} until your ${mission.title.toLowerCase()}`}
            </span>
          </h1>
        </div>
        <p className="mt-3 text-ink-soft">
          {mission.bnTitle}, {formatDate(date)}.{" "}
          <Link href="/missions" className="font-semibold text-ink underline decoration-mist decoration-2 underline-offset-4 hover:decoration-ink">
            Change
          </Link>
        </p>
      </section>

      <div className="grid gap-10 md:grid-cols-[1fr_15rem]">
        <section aria-labelledby="plan">
          <h2 id="plan" className="text-h2">
            {allDoneToday ? "Today’s plan is done" : daysLeft === 0 ? "A last warm-up" : plan.isRepeat ? "Everything’s done. Run it once more" : `Today’s ${plan.minutes} minutes`}
          </h2>
          <p className="mb-4 text-ink-soft">
            {doneCount} of {(mission.steps ?? []).length} steps done for this mission.
          </p>
          <ol className="space-y-3">
            {plan.steps.map((step) => (
              <StepRow key={step.id} step={step} done={!plan.isRepeat && state.doneSteps.includes(step.id)} />
            ))}
          </ol>
        </section>

        <aside className="space-y-8">
          <div>
            <h2 className="text-h3">Daily goal</h2>
            <p className="text-ink-soft">
              {Math.floor(Math.min(todayMinutes, goal))} of {goal} minutes
            </p>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-mist" role="progressbar" aria-valuemin={0} aria-valuemax={goal} aria-valuenow={Math.min(todayMinutes, goal)} aria-label="Minutes practised today">
              <div className="h-full rounded-full bg-leaf transition-[width]" style={{ width: `${Math.min(100, (todayMinutes / goal) * 100)}%` }} />
            </div>
          </div>
          <div>
            <h2 className="text-h3">Words</h2>
            <p className="text-ink-soft">{due === 0 ? "Nothing waiting right now." : `${due} ${due === 1 ? "word is" : "words are"} waiting in today’s session.`}</p>
            {due > 0 ? (
              <Link href="/review" className="btn btn-quiet mt-2">
                Learn {due}
              </Link>
            ) : null}
          </div>
          <div>
            <h2 className="text-h3">On the bus?</h2>
            <p className="text-ink-soft">Earphones in, listen and repeat. No reading needed.</p>
            <Link href="/jam" className="btn btn-quiet mt-2">
              Start jam mode
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}

function StepRow({ step, done }: { step: MissionStep; done: boolean }) {
  const Icon = stepIcons[step.kind];
  return (
    <li className={cn("sheet flex items-center gap-3 p-3 pr-4", done && "opacity-70")}>
      <button
        type="button"
        onClick={() => !done && learner.completeStep(step.id, step.minutes)}
        aria-pressed={done}
        aria-label={done ? `${step.title}: done` : `Mark “${step.title}” as done`}
        className={cn(
          "grid size-11 shrink-0 place-items-center rounded-full transition-colors",
          done ? "bg-leaf text-paper" : "shadow-[inset_0_0_0_2px_var(--mist)] hover:shadow-[inset_0_0_0_2px_var(--leaf)]",
        )}
      >
        {done ? <Check className="size-5" aria-hidden /> : <Icon className="size-[1.1rem] text-ink-soft" aria-hidden />}
      </button>
      <Link href={step.href} className="min-w-0 flex-1 py-1">
        <span className={cn("block font-semibold", done && "line-through decoration-2")}>{step.title}</span>
        <span className="block text-sm text-ink-soft">{step.bnTitle}</span>
      </Link>
      <span className="shrink-0 text-sm text-ink-soft">{step.minutes} min</span>
    </li>
  );
}

function Afterwards({ mission }: { mission: Mission }) {
  return (
    <div>
      <h1 className="matra text-display max-w-[18ch]">How did your {mission.title.toLowerCase()} go?</h1>
      <p className="mt-4 max-w-[52ch] text-lg text-ink-soft">
        Whatever happened, you showed up and practised. Pick what’s next, and your streak and saved words come with you.
      </p>
      <div className="mt-10">
        <MissionPicker />
      </div>
    </div>
  );
}
