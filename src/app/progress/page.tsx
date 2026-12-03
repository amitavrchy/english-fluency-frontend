"use client";

import { useQuery } from "@tanstack/react-query";
import { CEFR_LEVELS } from "@/features/levels";
import { listAllWords, listGrammarTopics, listRehearsals, listStories } from "@/lib/api/endpoints";

import { PageHeader } from "@/components/page-header";
import { LoadingBlock } from "@/components/query-state";
import { addDays, currentStreak, dayKey, toBanglaDigits } from "@/lib/learner/logic";
import { learner, useHydrated, useLearner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";

const goals = [5, 10, 15, 20];
const WEEKS = 12;

export default function ProgressPage() {
  const hydrated = useHydrated();
  const state = useLearner();
  if (!hydrated) return <LoadingBlock />;

  const today = dayKey();
  const streak = currentStreak(state.activity, today);
  const days = Object.values(state.activity);
  const totalMinutes = Math.floor(days.reduce((sum, day) => sum + day.minutes, 0));
  const rehearsals = Object.values(state.rehearsals).reduce((sum, count) => sum + count, 0);
  const saved = Object.values(state.saved);
  const remembered = saved.filter((word) => word.reps >= 2).length;

  // Calendar: the last 12 weeks, Saturday-first like the Bangladeshi work week.
  const todayDate = new Date(`${today}T00:00:00`);
  const offset = (todayDate.getDay() + 1) % 7;
  const start = addDays(today, -offset - (WEEKS - 1) * 7);
  const cells = Array.from({ length: WEEKS * 7 }, (_, i) => addDays(start, i)).filter((key) => key <= today);

  return (
    <div>
      <PageHeader title="Progress" bn="অগ্রগতি" description="Saved on this phone. Once you sign in, it moves with you to any device." />

      <section aria-label="Streak" className="mb-12">
        <p className="relative pt-4">
          <span aria-hidden className="absolute left-0 top-0 h-2 w-40 rounded-full bg-marigold" />
          <span className="text-[clamp(4rem,2.5rem+8vw,7rem)] font-extrabold leading-none" style={{ fontVariationSettings: '"wdth" 75' }}>
            {toBanglaDigits(streak)}
          </span>
          <span className="ml-3 text-h2">{streak === 1 ? "day in a row" : "days in a row"}</span>
        </p>
        <p className="mt-2 text-ink-soft">
          {streak === 0 ? "Practise for a minute today to start a streak." : "Practise any amount today to keep it going."}
        </p>
      </section>

      <dl className="mb-12 grid grid-cols-2 gap-x-6 gap-y-6 border-y border-mist py-6 sm:grid-cols-3">
        {[
          { label: "Minutes practised", value: totalMinutes },
          { label: "Practice calls", value: rehearsals },
          { label: "Words saved", value: saved.length },
          { label: "Words remembered", value: remembered },
          { label: "Stories finished", value: Object.values(state.stories).filter((story) => story.finished).length },
          { label: "Grammar lessons", value: Object.keys(state.grammar ?? {}).length },
        ].map((item) => (
          <div key={item.label}>
            <dt className="text-sm text-ink-soft">{item.label}</dt>
            <dd className="text-h1 tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>

      <LevelBreakdown />

      <section aria-labelledby="calendar" className="mb-12">
        <h2 id="calendar" className="text-h2">Last 12 weeks</h2>
        <p className="mb-4 text-ink-soft">Each square is a day. Darker means more minutes.</p>
        <div className="grid grid-flow-col grid-rows-7 gap-1 overflow-x-auto pb-2" role="img" aria-label={`Practice calendar: active on ${cells.filter((key) => state.activity[key]).length} of the last ${cells.length} days`}>
          {cells.map((key) => {
            const minutes = state.activity[key]?.minutes ?? 0;
            const active = !!state.activity[key];
            return (
              <span
                key={key}
                title={`${key}: ${Math.floor(minutes)} min`}
                className={cn(
                  "size-[clamp(0.9rem,2.4vw,1.25rem)] rounded-[4px]",
                  !active && "bg-mist/70",
                  active && minutes < 5 && "bg-leaf/35",
                  active && minutes >= 5 && minutes < state.dailyGoalMinutes && "bg-leaf/65",
                  active && minutes >= state.dailyGoalMinutes && "bg-leaf",
                  key === today && "ring-2 ring-marigold ring-offset-2 ring-offset-paper",
                )}
              />
            );
          })}
        </div>
      </section>

      <section aria-labelledby="goal" className="mb-12">
        <h2 id="goal" className="text-h2">Daily goal</h2>
        <p className="mb-3 text-ink-soft">Pick something you can do even on a busy day.</p>
        <div role="radiogroup" aria-labelledby="goal" className="flex flex-wrap gap-2">
          {goals.map((minutes) => (
            <button
              key={minutes}
              type="button"
              role="radio"
              aria-checked={state.dailyGoalMinutes === minutes}
              onClick={() => learner.setGoal(minutes)}
              className={cn("btn min-w-24", state.dailyGoalMinutes === minutes ? "btn-ink" : "btn-quiet")}
            >
              {minutes} min
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="data">
        <h2 id="data" className="text-h3">Your data</h2>
        <p className="mb-3 text-ink-soft">Recordings never leave this phone. Clearing removes your streak, saved words and mission.</p>
        <button
          type="button"
          onClick={() => {
            if (window.confirm("Clear all progress on this phone? This can't be undone.")) learner.reset();
          }}
          className="btn btn-quiet text-redpen"
        >
          Clear progress
        </button>
      </section>
    </div>
  );
}

/** How far the learner has gone at each CEFR level, across every feature. */
function LevelBreakdown() {
  const state = useLearner();
  const words = useQuery({ queryKey: ["all-words"], queryFn: listAllWords });
  const stories = useQuery({ queryKey: ["stories"], queryFn: () => listStories() });
  const grammar = useQuery({ queryKey: ["grammar-topics", undefined], queryFn: () => listGrammarTopics({}) });
  const calls = useQuery({ queryKey: ["rehearsals"], queryFn: () => listRehearsals() });
  if (!words.data || !stories.data || !grammar.data || !calls.data) return null;

  const rows = CEFR_LEVELS.map((level) => {
    const w = words.data.filter((word) => word.level === level);
    const s = stories.data.filter((story) => story.level === level);
    const g = grammar.data.items.filter((topic) => topic.level === level);
    const c = calls.data.filter((call) => (call.level ?? "B1") === level);
    return {
      level,
      cells: [
        { done: w.filter((word) => state.saved[word.id]).length, total: w.length },
        { done: s.filter((story) => state.stories[story.id]?.finished).length, total: s.length },
        { done: g.filter((topic) => state.grammar?.[topic.slug]).length, total: g.length },
        { done: c.filter((call) => state.rehearsals[call.id]).length, total: c.length },
      ],
    };
  });

  return (
    <section aria-labelledby="by-level" className="mb-12">
      <h2 id="by-level" className="text-h2">By level</h2>
      <p className="mb-4 text-ink-soft">What you have covered at each level, out of what the app offers.</p>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[32rem] text-left">
          <thead>
            <tr className="border-b border-mist text-sm text-ink-soft">
              <th className="py-2 pr-4 font-semibold">Level</th>
              <th className="py-2 pr-4 font-semibold">Words added</th>
              <th className="py-2 pr-4 font-semibold">Stories read</th>
              <th className="py-2 pr-4 font-semibold">Grammar</th>
              <th className="py-2 font-semibold">Practice calls</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.level} className="border-b border-mist">
                <th scope="row" className="py-3 pr-4 text-h3">{row.level}</th>
                {row.cells.map((cell, i) => (
                  <td key={i} className="py-3 pr-4 tabular-nums">
                    <span className="font-semibold">{cell.done}</span>
                    <span className="text-ink-soft">/{cell.total.toLocaleString("en")}</span>
                    <span className="mt-1 block h-1.5 w-20 overflow-hidden rounded-full bg-mist" aria-hidden>
                      <span className="block h-full rounded-full bg-leaf" style={{ width: `${cell.total ? (cell.done / cell.total) * 100 : 0}%` }} />
                    </span>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
