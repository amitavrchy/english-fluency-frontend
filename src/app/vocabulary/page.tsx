"use client";

import { useQuery } from "@tanstack/react-query";
import { AudioLines, BookOpenText, Ear, Gauge } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { LoadingBlock } from "@/components/query-state";
import { listAllWords, listMissions, listStorySeries } from "@/lib/api/endpoints";
import { addDays, dayKey, isDue, reviewsBeforeDeadline, toBanglaDigits } from "@/lib/learner/logic";
import { learner, useHydrated, useLearner } from "@/lib/learner/store";
import { newWordLimit } from "@/lib/vocab/session";
import { CEFR_LEVELS } from "@/features/levels";
import { BrowseWords } from "./browse-words";

const formatDay = (key: string) =>
  new Date(`${key}T00:00:00`).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });

export default function VocabularyPage() {
  const hydrated = useHydrated();
  if (!hydrated) return <LoadingBlock />;
  return (
    <div>
      <PageHeader
        title="Words"
        bn="শব্দ"
        description="A few minutes a day: meet new words by sound, then recall them in real sentences until they stick."
      />
      <TodayPanel />
      <MissionWords />
      <LevelPacks />
      <TopicPacks />
      <Tools />
      <BrowseWords />
    </div>
  );
}

function TodayPanel() {
  const state = useLearner();
  const today = dayKey();
  const saved = Object.values(state.saved);
  const due = saved.filter((word) => isDue(word, today) && (word.reps > 0 || word.lapses)).length;
  const fresh = saved.filter((word) => word.reps === 0 && !word.lapses).length;
  const newToday = Math.min(fresh, newWordLimit(saved, today));
  const total = due + newToday;

  return (
    <section aria-labelledby="today-words" className="mb-10 overflow-hidden rounded-sheet bg-ink text-paper dark:bg-sheet dark:text-ink dark:shadow-[inset_0_0_0_1px_var(--mist)]">
      <div className="flex flex-wrap items-end justify-between gap-6 p-6 sm:p-8">
        <div>
          <h2 id="today-words" className="text-h3 opacity-80">Today’s session</h2>
          <p className="mt-2 flex items-baseline gap-3">
            <span className="text-[clamp(3.5rem,2.5rem+5vw,5.5rem)] font-extrabold leading-none" style={{ fontVariationSettings: '"wdth" 75' }}>
              {toBanglaDigits(total)}
            </span>
            <span className="text-lg">
              {total === 0 ? "nothing due" : total === 1 ? "word" : "words"}
            </span>
          </p>
          <p className="mt-2 opacity-80">
            {total === 0
              ? saved.length === 0
                ? "Add your mission’s words or read a story to begin."
                : "You’re caught up. Come back tomorrow."
              : `${newToday} new, ${due} to review. About ${Math.max(2, Math.round(newToday * 1.2 + due * 0.4))} minutes.`}
          </p>
        </div>
        {total > 0 ? (
          <Link href="/review" className="btn btn-marigold min-h-14 px-8 text-lg">
            Start
          </Link>
        ) : null}
      </div>
    </section>
  );
}

function MissionWords() {
  const state = useLearner();
  const missions = useQuery({ queryKey: ["missions"], queryFn: listMissions });
  const words = useQuery({ queryKey: ["all-words"], queryFn: listAllWords });
  const mission = missions.data?.find((item) => item.id === state.mission?.id);
  if (!mission || !state.mission || !words.data) return null;

  const today = dayKey();
  const date = state.mission.date;
  if (date <= today) return null;
  const entries = (mission.wordIds ?? [])
    .map((id) => words.data.find((word) => word.id === id))
    .filter((word): word is NonNullable<typeof word> => !!word);
  const added = entries.filter((word) => state.saved[word.id]).length;
  const reviews = reviewsBeforeDeadline(today, date);

  return (
    <section aria-labelledby="mission-words" className="mb-10">
      <h2 id="mission-words" className="text-h2">Words for your {mission.title.toLowerCase()}</h2>
      <p className="mt-1 max-w-[60ch] text-ink-soft">
        {entries.length} words that come up in this kind of conversation. Reviews are fitted into the days you have:
        each word gets about {reviews} reviews, and the last one lands on {formatDay(addDays(date, -1))}.
      </p>
      <ul className="mt-4 flex flex-wrap gap-2">
        {entries.map((word) => (
          <li
            key={word.id}
            lang="en"
            className={
              state.saved[word.id]
                ? "rounded-full bg-leaf-wash px-3 py-1 font-phrase text-leaf"
                : "rounded-full px-3 py-1 font-phrase shadow-[inset_0_0_0_1.5px_var(--mist)]"
            }
          >
            {word.lemma}
          </li>
        ))}
      </ul>
      {added < entries.length ? (
        <button
          type="button"
          onClick={() =>
            learner.saveMany(
              entries.map((word) => ({ id: word.id, lemma: word.lemma, bn: word.meanings?.[0]?.bnMeaning ?? "" })),
              "mission",
              date,
            )
          }
          className="btn btn-ink mt-4"
        >
          {added === 0 ? `Add all ${entries.length} words` : `Add the other ${entries.length - added}`}
        </button>
      ) : (
        <p className="mt-4 font-semibold text-leaf">All {entries.length} words are in your plan.</p>
      )}
    </section>
  );
}

function Tools() {
  const state = useLearner();
  const finishedStories = Object.values(state.stories).filter((story) => story.finished).length;
  return (
    <section aria-labelledby="ways" className="mb-12">
      <h2 id="ways" className="sr-only">More ways to learn words</h2>
      <Link
        href="/stories"
        className="group mb-3 grid gap-1 rounded-sheet bg-marigold-wash p-6 transition-colors hover:bg-marigold/25 sm:grid-cols-[auto_1fr_auto] sm:items-center sm:gap-5"
      >
        <BookOpenText className="size-8" aria-hidden />
        <span>
          <span className="block text-h2">গল্পে শব্দ</span>
          <span className="block text-ink-soft">
            Short Bangla stories about everyday life, with the English words woven in. Tap a word to learn it as you read.
          </span>
        </span>
        <span className="font-semibold">{finishedStories > 0 ? `${finishedStories} read` : "Read a story"}</span>
      </Link>
      <ul className="divide-y divide-mist border-y border-mist">
        {[
          {
            href: "/vocabulary/placement",
            icon: Gauge,
            title: "How many words do you know?",
            text: state.placement
              ? `Last estimate: about ${state.placement.estimate.toLocaleString("en")} words (${state.placement.level}).`
              : "A 3-minute check that estimates your vocabulary size, so you skip what you already know.",
          },
          { href: "/vocabulary/heard", icon: Ear, title: "I heard a word", text: "Heard something new in a meeting or a show? Save it in two taps." },
          { href: "/vocabulary/sounds", icon: AudioLines, title: "Sound pairs", text: "v or w, s or sh, t or th: train your ear for the sounds Bangla doesn’t have." },
        ].map((tool) => (
          <li key={tool.href}>
            <Link href={tool.href} className="-mx-3 flex items-start gap-4 rounded-control px-3 py-4 hover:bg-mist/40">
              <tool.icon className="mt-1 size-5 shrink-0 text-ink-soft" aria-hidden />
              <span>
                <span className="block text-h3">{tool.title}</span>
                <span className="block text-ink-soft">{tool.text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

const PACK = 20;

/** Add the next unsaved words of a level to today's sessions, twenty at a time. */
function LevelPacks() {
  const state = useLearner();
  const words = useQuery({ queryKey: ["all-words"], queryFn: listAllWords });
  if (!words.data) return null;
  const rows = CEFR_LEVELS.map((level) => {
    const atLevel = words.data.filter((word) => word.level === level);
    const saved = atLevel.filter((word) => state.saved[word.id]).length;
    return { level, total: atLevel.length, saved, next: atLevel.filter((word) => !state.saved[word.id]).slice(0, PACK) };
  }).filter((row) => row.total > 0);

  return (
    <section aria-labelledby="packs" className="mb-12">
      <h2 id="packs" className="text-h2">Learn by level</h2>
      <p className="mb-4 text-ink-soft">
        {words.data.length.toLocaleString("en")} words from A1 to C2. Most new words are B2, C1 and C2, each first met in a story. Add twenty at a time; they join your daily session.
      </p>
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {rows.map((row) => (
          <li key={row.level} className="sheet flex flex-col gap-3 p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-h2">{row.level}</span>
              <span className="text-sm text-ink-soft tabular-nums">
                {row.saved.toLocaleString("en")} / {row.total.toLocaleString("en")} added
              </span>
            </div>
            <span className="block h-2 overflow-hidden rounded-full bg-mist" aria-hidden>
              <span className="block h-full rounded-full bg-leaf" style={{ width: `${(row.saved / row.total) * 100}%` }} />
            </span>
            <button
              type="button"
              disabled={row.next.length === 0}
              onClick={() =>
                learner.saveMany(
                  row.next.map((word) => ({ id: word.id, lemma: word.lemma, bn: word.meanings?.[0]?.bnMeaning ?? "" })),
                  "story",
                )
              }
              className="btn btn-quiet"
            >
              {row.next.length === 0 ? "All added" : `Add ${row.next.length} ${row.level} words`}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Story-library words grouped by series topic, twenty at a time. */
function TopicPacks() {
  const state = useLearner();
  const words = useQuery({ queryKey: ["all-words"], queryFn: listAllWords });
  const series = useQuery({ queryKey: ["story-series"], queryFn: () => listStorySeries() });
  if (!words.data || !series.data) return null;
  const bySeries = new Map<string, typeof words.data>();
  for (const word of words.data) {
    const storyId = word.context?.storyId;
    if (!storyId) continue;
    const seriesId = storyId.replace(/-\d+$/, "");
    bySeries.set(seriesId, [...(bySeries.get(seriesId) ?? []), word]);
  }

  return (
    <section aria-labelledby="topics" className="mb-12">
      <h2 id="topics" className="text-h2">Learn by topic</h2>
      <p className="mb-4 text-ink-soft">Each topic is a story series. Add its words, then read the stories to meet them in context.</p>
      <ul className="divide-y divide-mist border-y border-mist">
        {series.data.map((item) => {
          const list = bySeries.get(item.id) ?? [];
          const added = list.filter((word) => state.saved[word.id]).length;
          const next = list.filter((word) => !state.saved[word.id]).slice(0, PACK);
          return (
            <li key={item.id} className="flex flex-wrap items-center gap-3 py-3">
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {item.bnTitle} <span lang="en" className="font-normal text-ink-soft">{item.title}</span>
                </p>
                <p className="text-sm text-ink-soft">
                  {item.level}, {item.theme}, {added}/{list.length} added
                </p>
              </div>
              <Link href={item.storyIds?.[0] ? `/stories/${item.storyIds[0]}` : "/stories"} className="text-sm font-semibold underline underline-offset-2">
                Read
              </Link>
              <button
                type="button"
                disabled={next.length === 0}
                onClick={() =>
                  learner.saveMany(
                    next.map((word) => ({ id: word.id, lemma: word.lemma, bn: word.meanings?.[0]?.bnMeaning ?? "" })),
                    "story",
                  )
                }
                className="btn btn-quiet min-h-10"
              >
                {next.length === 0 ? "All added" : `Add ${next.length}`}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
