import { AnimatedCount } from "@/components/animated-count";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  BookOpenText,
  Check,
  Ear,
  GraduationCap,
  Headphones,
  Mic,
  MessageSquareQuote,
  PencilLine,
  PhoneCall,
  Play,
  Sparkles,
  Target,
  Volume2,
} from "lucide-react";
import { RevealObserver } from "@/components/reveal-observer";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { plans } from "@/config/plans";
import { siteConfig } from "@/config/site";
import {
  getRehearsal,
  getStory,
  getWords,
  listAllWords,
  listFixes,
  listGrammarTopics,
  listMissions,
  listPrompts,
  listRehearsals,
  listShadowing,
  listSoundPairs,
  listStories,
  searchPhrases,
} from "@/lib/api/endpoints";
import type { BanglishFix, Mission, Phrase, SoundPair, Word } from "@/lib/api/types";
import { planForToday, toBanglaDigits } from "@/lib/learner/logic";
import { cn } from "@/lib/utils";
import { parseParagraph, type Segment } from "@/lib/vocab/story";
import { ContinueLink } from "./landing-continue";
import { MissionPreview, SayItDemo, type PreviewMission, type SayDemoItem } from "./landing-interactive";

export const metadata: Metadata = {
  title: { absolute: `${siteConfig.name} (${siteConfig.bnName}): English for the moment coming up in your life` },
  description: siteConfig.description,
};

/** The countdown the hero shows. A preview, not a statistic. */
const HERO_DAYS = 12;

/** Real queries the Say it demo runs through the real phrase search. */
const sayQueries = [
  { query: "deri hobe", script: "Banglish" },
  { query: "কবের মধ্যে লাগবে", script: "বাংলা" },
  { query: "bhebe boli", script: "Banglish" },
  { query: "not sure", script: "English" },
];

/** Shown when the content can't be loaded (backend unreachable or a request failed). */
const fallbackPreview: PreviewMission[] = [
  {
    id: "job-interview",
    title: "Job interview",
    bnTitle: "চাকরির ইন্টারভিউ",
    forWhom: "Viva boards, HR rounds and walk-in interviews",
    minutes: 13,
    steps: [
      { id: "a", kind: "phrases", title: "Introduce yourself without “Myself…”", done: true },
      { id: "b", kind: "fixes", title: "Red pen: interview mistakes", done: true },
      { id: "c", kind: "rehearse", title: "Rehearse the HR round", done: false },
    ],
  },
];

const byId = <T extends { id: string }>(items: T[], ids: string[]) =>
  ids.map((id) => items.find((item) => item.id === id)).filter((item): item is T => !!item);

/** Today's plan from the real planner, with the first two steps ticked off as a preview. */
function previewMission(mission: Mission): PreviewMission {
  const done = (mission.steps ?? []).slice(0, 2).map((step) => step.id);
  const plan = planForToday(mission, done, HERO_DAYS, 10, done);
  return {
    id: mission.id,
    title: mission.title,
    bnTitle: mission.bnTitle,
    forWhom: mission.forWhom,
    minutes: plan.minutes,
    steps: plan.steps.map((step) => ({ id: step.id, kind: step.kind, title: step.title, done: done.includes(step.id) })),
  };
}

const toSayItem = (phrase: Phrase, query: string, script: string): SayDemoItem => ({
  query,
  script,
  bn: phrase.bn,
  situation: phrase.situation,
  variants: phrase.variants ?? [],
});

/**
 * Rebuild the page from the content source at most once an hour (ISR). The build prerenders `/`
 * once; in production the next request after an hour gets the cached page while a fresh one
 * renders in the background, so backend edits show up without a redeploy.
 * Must be a literal for static analysis.
 */
export const revalidate = 3600;

/** A slow or blackholed backend must not stall the build or a revalidation. */
const LOAD_TIMEOUT_MS = 8000;

/** The value of a settled promise, or `fallback` when it failed (e.g. a sample id missing on the backend). */
const settled = <T,>(result: PromiseSettledResult<T>, fallback: T): T =>
  result.status === "fulfilled" ? (result.value ?? fallback) : fallback;

function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(`Landing content took longer than ${ms} ms`)), ms);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/**
 * Everything on the page comes from the real content (bundled demo set or the backend, via
 * `@/lib/api/endpoints`), so it never overstates what is inside. When the content can't be loaded
 * the page renders without counts or samples and still looks complete.
 */
async function loadLanding() {
  try {
    return await withTimeout(loadLandingContent(), LOAD_TIMEOUT_MS);
  } catch (error) {
    console.warn("[landing] content unavailable, rendering without samples:", error instanceof Error ? error.message : error);
    return null;
  }
}

async function loadLandingContent() {
  // The core lists: if any of these fails the whole page falls back to the no-data rendering.
  const [words, stories, missions, calls, phrases, fixes, grammar, soundPairs, prompts, shadowing] = await Promise.all([
    listAllWords(),
    listStories(),
    listMissions(),
    listRehearsals(),
    searchPhrases({}),
    listFixes(),
    listGrammarTopics(),
    listSoundPairs(),
    listPrompts(),
    listShadowing(),
  ]);
  // Optional samples: a missing story, call or word only drops the card that shows it.
  const [storyResult, callResult, wordsResult, ...sayResultsSettled] = await Promise.allSettled([
    getStory("rumana-interview"),
    getRehearsal("hr-interview"),
    getWords(["w-responsible", "w-deadline"]),
    ...sayQueries.map(({ query }) => searchPhrases({ q: query })),
  ]);
  const story = settled(storyResult, null);
  const call = settled(callResult, null);
  const sampleWords = settled(wordsResult, []);
  const sayResults = sayResultsSettled.map((result) => settled(result, []));

  const say = sayQueries.flatMap(({ query, script }, i) => {
    const phrase = sayResults[i]?.[0];
    return phrase ? [toSayItem(phrase, query, script)] : [];
  });

  // A story paragraph with two target words; the reader taps one.
  const paragraph = (story?.paragraphs ?? []).find((text) => parseParagraph(text).filter((seg) => seg.kind === "word").length >= 2);

  // The first question in the call that comes with a full set of hints.
  const callIndex = call && call.lines ? call.lines.findIndex((line, i) => line.speaker === "them" && (call.lines[i + 1]?.hints?.length ?? 0) >= 3) : -1;

  const contrasts = new Map<string, SoundPair>();
  for (const pair of soundPairs) if (!contrasts.has(pair.contrast)) contrasts.set(pair.contrast, pair);

  const word = (id: string) => sampleWords.find((item) => item.id === id) ?? null;

  return {
    counts: {
      words: words.length,
      stories: stories.length,
      missions: missions.length,
      calls: calls.length,
      phrases: phrases.length,
      fixes: fixes.length,
      grammar: grammar.items.length,
      sounds: soundPairs.length,
    },
    missions,
    preview: missions.slice(0, 6).map(previewMission),
    say,
    fixes: byId(fixes, ["f-myself", "f-needful", "f-having"]),
    story: story && paragraph ? { title: story.title, bnTitle: story.bnTitle, segments: parseParagraph(paragraph) } : null,
    storyWord: word("w-responsible"),
    reviewWord: word("w-deadline"),
    sounds: [...contrasts.values()].slice(0, 5),
    soundTip: contrasts.get("p / f") ?? null,
    call:
      call && callIndex >= 0
        ? { partner: call.partner, question: call.lines[callIndex], answer: call.lines[callIndex + 1] }
        : null,
    prompt: prompts.items.find((item) => item.speakSeconds >= 45) ?? prompts.items[0] ?? null,
    shadow: shadowing.items[0] ?? null,
  };
}

type Landing = NonNullable<Awaited<ReturnType<typeof loadLanding>>>;

const round = (value: number) => (value >= 1000 ? `${Math.floor(value / 100) * 100}+` : `${value}`);

export default async function LandingPage() {
  const data = await loadLanding();
  const counts = data?.counts;
  const preview = data?.preview.length ? data.preview : fallbackPreview;
  const heroPhrase = data?.say[0];
  const heroFix = data?.fixes[0];

  return (
    <div className="overflow-x-clip bg-paper text-ink">
      <a href="#main" className="btn btn-ink sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50">
        Skip to content
      </a>

      <SiteHeader showMissions={!!data?.missions.length} />

      <main id="main">
        <RevealObserver />
        {/* ------------------------------------------------------------------ Hero */}
        <section aria-labelledby="hero-title" className="landing-wash relative isolate">
          <div aria-hidden className="landing-ruled absolute inset-0 -z-10" />
          <div className="mx-auto grid w-full lg:w-[80%] lg:max-w-none items-center gap-14 px-4 pb-20 pt-10 sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:gap-10 lg:pb-28 lg:pt-16">
            <div>
              <p className="animate-rise inline-flex max-w-full items-center gap-2 rounded-full bg-sheet/80 px-3.5 py-1.5 text-sm font-semibold text-ink-soft shadow-[inset_0_0_0_1px_var(--mist)] backdrop-blur">
                <span aria-hidden className="size-2 shrink-0 rounded-full bg-marigold" />
                বাংলাভাষীদের জন্য ইংরেজি, জীবনের আসল মুহূর্তের প্রস্তুতি
              </p>
              <h1
                id="hero-title"
                className="matra animate-rise mt-6 text-[clamp(2.45rem,1.5rem+4vw,4.6rem)] font-extrabold leading-[1.02] tracking-[-0.01em] [animation-delay:80ms]"
                style={{ fontVariationSettings: '"wdth" 82' }}
              >
                Your interview is{" "}
                <span className="whitespace-nowrap underline decoration-marigold decoration-[0.11em] underline-offset-[0.14em] [text-decoration-skip-ink:none]">
                  in {HERO_DAYS} days.
                </span>{" "}
                <span className="text-ink-soft">Your English will be ready.</span>
              </h1>
              <p className="animate-rise mt-6 max-w-[46ch] text-[1.15rem] text-ink-soft [animation-delay:160ms]">
                Pick the moment you’re preparing for: a job interview, a visa appointment, a client call, IELTS or a new life abroad.{" "}
                {siteConfig.name} turns the days you have left into a short plan for each day, explained in Bangla.
              </p>
              <div className="animate-rise mt-8 flex flex-wrap gap-3 [animation-delay:240ms]">
                <Link href="/missions" className="btn btn-marigold group px-5 shadow-[0_10px_24px_-12px_var(--marigold)]">
                  Choose my moment
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
                <Link href="/stories" className="btn btn-quiet bg-sheet/60">
                  <BookOpenText className="size-4" aria-hidden />
                  Read a story first
                </Link>
              </div>
              <p className="animate-rise mt-5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft [animation-delay:300ms]">
                {["Free.", "No sign-up needed to start.", "Works on any phone."].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <Check className="size-3.5 text-leaf" aria-hidden />
                    {item}
                  </span>
                ))}
              </p>

              {counts ? (
                <dl className="animate-rise mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-4 border-t border-mist pt-6 sm:grid-cols-4 [animation-delay:380ms]">
                  {[
                    { value: round(counts.words), label: "words" },
                    { value: counts.stories, label: "stories" },
                    { value: counts.calls, label: "practice calls" },
                    { value: counts.phrases, label: "phrases" },
                  ].map((item) => (
                    <div key={item.label} className="flex flex-col-reverse">
                      <dt className="mt-1 text-sm text-ink-soft">{item.label}</dt>
                      <dd className="text-[1.65rem] font-extrabold leading-none" style={{ fontVariationSettings: '"wdth" 80' }}>
                        <AnimatedCount value={item.value} />
                      </dd>
                    </div>
                  ))}
                </dl>
              ) : null}
            </div>

            {/* Layered preview of the real Today screen. */}
            <div className="animate-rise relative mx-auto w-full max-w-[26rem] [animation-delay:200ms] sm:pb-28 lg:mr-0">
              <div aria-hidden className="absolute -inset-10 -z-10 rounded-full bg-marigold/15 blur-3xl" />
              <MissionPreview
                missions={preview}
                daysLeft={HERO_DAYS}
                topRight={heroFix ? <HeroFixCard fix={heroFix} /> : null}
                bottomLeft={heroPhrase ? <HeroSayCard phrase={heroPhrase} /> : null}
              />
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ How it works */}
        <section id="how" aria-labelledby="how-title" className="scroll-mt-20 px-4 sm:px-6">
          <div className="relative mx-auto w-full lg:w-[80vw] lg:max-w-full overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-paper dark:bg-sheet dark:text-ink dark:shadow-[inset_0_0_0_1px_var(--mist)] sm:px-10 lg:px-14 lg:py-20">
            <div aria-hidden className="landing-dots absolute inset-0" />
            <div className="relative">
              <p className="font-semibold text-marigold">তিন ধাপে প্রস্তুতি</p>
              <h2 id="how-title" className="text-h1 mt-1">
                How it works
              </h2>
              <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-6 lg:gap-10">
                <HowStep n={1} title="Pick your moment and its date" bn="কী আর কবে">
                  Interview, visa, client call, IELTS, a presentation, a doctor’s visit abroad. Each mission knows the words, phrases and conversations it needs.
                  <HowVisual>
                    <div className="flex flex-wrap gap-1.5">
                      {preview.slice(0, 3).map((mission, i) => (
                        <span key={mission.id} className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", i === 0 ? "bg-marigold text-on-marigold" : "landing-glass")}>
                          {mission.bnTitle}
                        </span>
                      ))}
                    </div>
                    <p className="mt-3 flex items-baseline gap-2">
                      <span className="text-[2rem] font-extrabold leading-none" style={{ fontVariationSettings: '"wdth" 75' }}>
                        {toBanglaDigits(HERO_DAYS)}
                      </span>
                      <span className="text-sm font-semibold opacity-80">দিন বাকি</span>
                    </p>
                  </HowVisual>
                </HowStep>
                <HowStep n={2} title="Do today’s plan in about 10 minutes" bn="প্রতিদিন অল্প অল্প">
                  Phrases, words, a story and a quick drill, spread so you finish everything with a day to spare. Word reviews are timed for your date.
                  <HowVisual>
                    <ul className="space-y-1.5 text-sm">
                      {preview[0].steps.map((step) => (
                        <li key={step.id} className="flex items-center gap-2">
                          <span className={cn("grid size-4 shrink-0 place-items-center rounded-full", step.done ? "bg-leaf text-paper" : "landing-glass")}>
                            {step.done ? <Check className="size-3" /> : null}
                          </span>
                          <span className={cn("truncate", step.done && "line-through opacity-60")}>{step.title}</span>
                        </li>
                      ))}
                    </ul>
                  </HowVisual>
                </HowStep>
                <HowStep n={3} title="Rehearse the real conversation" bn="আসল কথোপকথনের মহড়া">
                  A practice call plays the interviewer or officer. You answer out loud against the clock, then play back and compare.
                  <HowVisual>
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-marigold text-on-marigold">
                        <Mic className="size-4" />
                      </span>
                      <Waveform bars={18} className="h-8 flex-1" />
                      <span className="text-sm font-semibold tabular-nums opacity-80">0:42</span>
                    </div>
                  </HowVisual>
                </HowStep>
              </ol>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ Say it demo */}
        <section id="say" aria-labelledby="say-title" className="scroll-mt-20">
          <div className="mx-auto grid w-full lg:w-[80%] lg:max-w-none items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:py-28">
            <div className="landing-reveal">
              <p className="font-semibold text-ink-soft">বলতে চাই</p>
              <h2 id="say-title" className="matra text-h1 mt-3 max-w-[18ch]">
                You know what you want to say. Here’s the English.
              </h2>
              <p className="mt-4 max-w-[48ch] text-[1.08rem] text-ink-soft">
                Type it in Bangla, in Banglish like “deri hobe”, or in English. Say it finds the phrase and gives it to you casual, polite and formal, with a note on when to use which.
              </p>
              <ul className="mt-6 space-y-2.5">
                {[
                  "Search in বাংলা, Banglish or English",
                  "Three registers for every phrase",
                  counts ? `${counts.phrases} phrases for real situations` : "Phrases for real situations",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-leaf-wash">
                      <Check className="size-3.5 text-leaf" aria-hidden />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
              {!data?.say.length ? (
                <Link href="/say" className="btn btn-ink mt-8">
                  Open Say it
                </Link>
              ) : null}
            </div>
            {data?.say.length ? (
              <div className="landing-reveal">
                <SayItDemo items={data.say} />
              </div>
            ) : null}
          </div>
        </section>

        {/* ------------------------------------------------------------------ What's inside */}
        <section id="inside" aria-labelledby="inside-title" className="scroll-mt-20 border-t border-mist bg-sheet/50">
          <div className="mx-auto w-full lg:w-[80%] lg:max-w-none px-4 py-20 sm:px-6 lg:py-28">
            <div className="landing-reveal flex flex-wrap items-end justify-between gap-6">
              <div>
                <p className="font-semibold text-ink-soft">ভেতরে যা আছে</p>
                <h2 id="inside-title" className="matra text-h1 mt-3">
                  What’s inside
                </h2>
                <p className="mt-3 max-w-[60ch] text-ink-soft">
                  Everything is written for Bangla speakers, with explanations in Bangla and filters from A1 to C2. No ads, and no AI in any of it.
                </p>
              </div>
            </div>

            <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
              <BentoCard
                className="md:col-span-2 lg:col-span-4"
                href="/stories"
                icon={BookOpenText}
                bn="গল্পে শব্দ"
                title="Words inside stories"
                stat={counts ? `${round(counts.words)} words, ${counts.stories} stories` : undefined}
                text="Bangla stories with English words woven in, from office politics to a courtroom drama. Tap a word for its sound, meaning and memory hook, then check yourself at the end."
                cta="Read a story"
              >
                {data?.story ? <StoryVisual story={data.story} word={data.storyWord} /> : null}
              </BentoCard>

              <BentoCard
                className="lg:col-span-2"
                href="/rehearse"
                icon={PhoneCall}
                bn="রিহার্সাল"
                title="Practice calls"
                stat={counts ? `${counts.calls} calls` : undefined}
                text="HR rounds, visa officers, angry customers, landlords. Hints when you freeze, a timer, and your recording to play back. Recordings stay on your phone."
                cta="Start a call"
              >
                {data?.call ? <CallVisual call={data.call} /> : null}
              </BentoCard>

              <BentoCard
                className="lg:col-span-2"
                href="/fixes"
                icon={PencilLine}
                bn="লাল কলম"
                title="Red pen"
                stat={counts ? `${counts.fixes} fixes` : undefined}
                text="English that sounds right in Bangla but confuses everyone else, corrected and explained in Bangla. Then test yourself."
                cta="See the fixes"
              >
                {data?.fixes.length ? <FixesVisual fixes={data.fixes} /> : null}
              </BentoCard>

              <BentoCard
                className="lg:col-span-2"
                href="/say"
                icon={MessageSquareQuote}
                bn="বলতে চাই"
                title="Say it"
                stat={counts ? `${counts.phrases} phrases` : undefined}
                text="One thing you want to say, three ways to say it."
                cta="Find a phrase"
              >
                {heroPhrase ? <RegistersVisual phrase={heroPhrase} /> : null}
              </BentoCard>

              <BentoCard
                className="lg:col-span-2"
                href="/vocabulary"
                icon={BookOpen}
                bn="শব্দ"
                title="Word sessions"
                text="Hear a word before you see it, then choose, fill the gap and recall it. Spaced repetition (SM-2) times each review, and mission words are spaced to be solid the day before your date."
                cta="Learn today’s words"
              >
                {data?.reviewWord ? <ReviewVisual word={data.reviewWord} /> : null}
              </BentoCard>

              <BentoCard
                className="lg:col-span-2"
                href="/vocabulary/sounds"
                icon={Ear}
                bn="উচ্চারণ"
                title="Sound pairs"
                stat={counts ? `${counts.sounds} pairs` : undefined}
                text="Train your ear on the sounds Bangla doesn’t have: v and w, s and sh, p and f, t and th, z and j."
                cta="Practise sounds"
              >
                {data?.sounds.length ? <SoundsVisual pairs={data.sounds} /> : null}
              </BentoCard>

              <BentoCard
                className="lg:col-span-2"
                href="/jam"
                icon={Headphones}
                bn="জ্যাম মোড"
                title="Jam mode"
                text="Hands-free listen-and-repeat for the bus or a traffic jam. Earphones in, no reading needed."
                cta="Start jam mode"
              >
                <JamVisual />
              </BentoCard>

              <BentoCard
                className="md:col-span-2 lg:col-span-2"
                href="/speaking"
                icon={Mic}
                bn="স্পিকিং"
                title="Shadowing and timed prompts"
                text="Shadow native lines and compare your recording, or speak to a prompt against the clock."
                cta="Start speaking"
              >
                {data?.prompt ? <PromptVisual prompt={data.prompt.prompt} seconds={data.prompt.speakSeconds} /> : null}
              </BentoCard>
            </div>

            {/* Smaller tools, all real routes. */}
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { href: "/grammar", icon: GraduationCap, title: "Grammar", text: counts ? `${counts.grammar} lessons, compared with Bangla` : "Lessons compared with Bangla" },
                { href: "/vocabulary/placement", icon: Target, title: "Placement test", text: "Find your vocabulary size in a few minutes" },
                { href: "/vocabulary/heard", icon: Volume2, title: "I heard a word", text: "Save a word from your day to learn later" },
                { href: "/progress", icon: BarChart3, title: "Progress", text: "Streak, minutes and a 12-week calendar" },
              ].map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="sheet landing-lift group flex h-full items-start gap-3 p-4">
                    <span className="grid size-9 shrink-0 place-items-center rounded-control bg-paper">
                      <item.icon className="size-[1.1rem] text-ink-soft" aria-hidden />
                    </span>
                    <span className="min-w-0">
                      <span className="flex items-center gap-1 font-semibold">
                        {item.title}
                        <ArrowRight className="size-3.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                      </span>
                      <span className="block text-sm text-ink-soft">{item.text}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ------------------------------------------------------------------ Missions */}
        {data?.missions.length ? (
          <section id="missions" aria-labelledby="missions-title" className="scroll-mt-20">
            <div className="mx-auto w-full lg:w-[80%] lg:max-w-none px-4 py-20 sm:px-6 lg:py-28">
              <div className="landing-reveal flex flex-wrap items-end justify-between gap-6">
                <div>
                  <p className="font-semibold text-ink-soft">আপনার সামনে কোন দিনটা?</p>
                  <h2 id="missions-title" className="matra text-h1 mt-3">
                    Built around {data.missions.length} real moments
                  </h2>
                </div>
                <Link href="/missions" className="btn btn-quiet group">
                  See all missions
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
              </div>
              <ul className="landing-reveal mt-10 grid grid-cols-1 gap-2.5 min-[420px]:grid-cols-2 lg:grid-cols-4">
                {data.missions.map((mission) => (
                  <li key={mission.id}>
                    <Link
                      href="/missions"
                      className="group flex h-full items-center justify-between gap-3 rounded-control bg-sheet px-4 py-3 shadow-[inset_0_0_0_1px_var(--mist)] transition-shadow hover:shadow-[inset_0_0_0_1.5px_var(--ink-soft)]"
                    >
                      <span className="min-w-0">
                        <span className="block font-semibold leading-snug">{mission.bnTitle}</span>
                        <span className="block text-sm text-ink-soft">{mission.title}</span>
                      </span>
                      <span className="shrink-0 text-xs font-semibold text-ink-soft">
                        {mission.locked ? "Pro" : `${(mission.steps ?? []).length} steps`}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {/* ------------------------------------------------------------------ Made for Bangla speakers */}
        <section id="bangla" aria-labelledby="bangla-title" className={cn("scroll-mt-20", !data?.missions.length && "pt-4")}>
          <div className="mx-auto w-full lg:w-[80%] lg:max-w-none px-4 pb-20 sm:px-6 lg:pb-28">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
              <div className="landing-reveal lg:sticky lg:top-24 lg:self-start">
                <p className="font-semibold text-ink-soft">বাংলাভাষীদের জন্য তৈরি</p>
                <h2 id="bangla-title" className="matra text-h1 mt-3 max-w-[16ch]">
                  Made for the way Bangla speakers learn
                </h2>
                <p className="mt-4 max-w-[46ch] text-ink-soft">
                  Not a translated course. The explanations, the mistakes and the sounds are chosen for people who think in Bangla first.
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <BanglaTile title="Explained in Bangla" icon={BookOpenText}>
                  {data?.fixes[1] ? (
                    <>
                      <p lang="en" className="font-phrase font-semibold">
                        {data.fixes[1].right}
                      </p>
                      <p className="mt-1 text-[0.95rem] text-ink-soft">{data.fixes[1].bnWhy}</p>
                    </>
                  ) : (
                    <p className="text-ink-soft">Every rule, mistake and tip comes with a short Bangla explanation.</p>
                  )}
                </BanglaTile>
                <BanglaTile title="Bangla memory hooks" icon={Sparkles}>
                  {data?.reviewWord?.bnHook ? (
                    <>
                      <p lang="en" className="font-phrase font-semibold">
                        {data.reviewWord.lemma}
                      </p>
                      <p className="mt-1 text-[0.95rem] text-ink-soft">{data.reviewWord.bnHook}</p>
                    </>
                  ) : (
                    <p className="text-ink-soft">Words come with a Bangla hook that makes them stick.</p>
                  )}
                </BanglaTile>
                <BanglaTile title="The mistakes Banglish makes" icon={PencilLine}>
                  {data?.fixes[2] ? (
                    <>
                      <p lang="en" className="font-phrase text-ink-soft line-through decoration-redpen decoration-2">
                        {data.fixes[2].wrong}
                      </p>
                      <p lang="en" className="font-phrase font-semibold">
                        {data.fixes[2].right}
                      </p>
                      <p className="mt-1 text-[0.95rem] text-ink-soft">{data.fixes[2].bnWhy}</p>
                    </>
                  ) : (
                    <p className="text-ink-soft">“Myself Rafi”, “do the needful”, “I am having fever”: corrected and explained.</p>
                  )}
                </BanglaTile>
                <BanglaTile title="Sounds Bangla doesn’t have" icon={Ear}>
                  {data?.soundTip ? (
                    <>
                      <p className="flex flex-wrap items-baseline gap-x-2">
                        <span lang="en" className="font-phrase font-semibold">
                          {data.soundTip.a} / {data.soundTip.b}
                        </span>
                        <span className="text-sm font-semibold text-ink-soft">{data.soundTip.contrast}</span>
                      </p>
                      <p className="mt-1 text-[0.95rem] text-ink-soft">{data.soundTip.bnTip}</p>
                    </>
                  ) : (
                    <p className="text-ink-soft">Minimal pairs for v and w, s and sh, p and f, t and th, z and j, with tips in Bangla.</p>
                  )}
                </BanglaTile>
              </div>
            </div>
          </div>
        </section>

        {/* ------------------------------------------------------------------ Plans */}
        <section id="plans" aria-labelledby="plans-title" className="scroll-mt-20 border-t border-mist bg-sheet/50">
          <div className="mx-auto w-full lg:w-[80%] lg:max-w-none px-4 py-20 sm:px-6 lg:py-28">
            <div className="landing-reveal text-center">
              <p className="font-semibold text-ink-soft">প্ল্যান</p>
              <h2 id="plans-title" className="text-h1 mx-auto mt-1 max-w-[22ch]">
                Free to learn. Pay only for the AI coach.
              </h2>
              <p className="mx-auto mt-3 max-w-[58ch] text-ink-soft">
                Every mission, story, word, phrase, practice call and lesson is free, with no ads. If you want an AI coach to review your practice interviews, Pro adds that. It is the only part of {siteConfig.name} that uses AI.
              </p>
            </div>
            <ul className="mt-12 grid gap-4 md:grid-cols-3">
              {plans.map((plan) => {
                const featured = plan.id === "pro";
                return (
                  <li
                    key={plan.id}
                    className={cn(
                      "landing-reveal relative flex flex-col rounded-sheet p-6",
                      featured
                        ? "bg-ink text-paper shadow-[0_30px_60px_-30px_color-mix(in_srgb,var(--ink)_70%,transparent)] dark:bg-sheet dark:text-ink dark:shadow-[inset_0_0_0_2px_var(--marigold)] md:-my-3 md:py-9"
                        : "sheet",
                    )}
                  >
                    <h3 className="flex items-center gap-2 text-h3">
                      {featured ? <Sparkles className="size-4 text-marigold" aria-hidden /> : null}
                      {plan.name}
                    </h3>
                    <p className="mt-3">
                      <span className="text-[2.6rem] font-extrabold leading-none" style={{ fontVariationSettings: '"wdth" 80' }}>
                        {plan.price}
                      </span>
                      <span className="ml-2 opacity-75">{plan.period}</span>
                    </p>
                    <p className="mt-2 opacity-85">{plan.summary}</p>
                    <ul className="mt-5 flex-1 space-y-2">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex gap-2 text-[0.98rem]">
                          <Check className={cn("mt-1 size-4 shrink-0", featured ? "text-marigold" : "text-leaf")} aria-hidden />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    {plan.id === "free" ? (
                      <Link href="/missions" className="btn btn-ink mt-6">
                        Start free
                      </Link>
                    ) : (
                      <Link href="/pricing" className={cn("btn mt-6", featured ? "btn-marigold" : "btn-quiet")}>
                        See plans
                        <span className="sr-only"> for {plan.name}</span>
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ------------------------------------------------------------------ Closing call to action */}
        <section aria-labelledby="cta-title" className="px-4 py-20 sm:px-6 lg:py-28">
          <div className="landing-reveal relative mx-auto w-full lg:w-[80vw] lg:max-w-full overflow-hidden rounded-[2rem] bg-ink px-6 py-14 text-center text-paper dark:bg-sheet dark:text-ink dark:shadow-[inset_0_0_0_1px_var(--mist)] sm:px-10 lg:py-20">
            <div aria-hidden className="landing-dots absolute inset-0" />
            <div aria-hidden className="absolute -bottom-24 left-1/2 h-48 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-marigold/25 blur-3xl" />
            <div className="relative">
              <h2 id="cta-title" className="mx-auto max-w-[24ch] text-[clamp(1.9rem,1.3rem+2.4vw,3rem)] font-extrabold leading-[1.35]" style={{ fontVariationSettings: '"wdth" 85' }}>
                কোন মুহূর্তের জন্য প্রস্তুতি নিচ্ছেন?
              </h2>
              <p className="mx-auto mt-3 max-w-[46ch] text-lg opacity-80">
                Choose it, set the date, and today’s plan is ready in a few seconds.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <Link href="/missions" className="btn btn-marigold group px-6">
                  Choose my moment
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </Link>
                <Link href="/today" className="btn landing-glass">
                  Open the app
                </Link>
              </div>
              <p className="mt-5 text-sm opacity-70">Free. No sign-up needed to start. Works on any phone.</p>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}

// ---------------------------------------------------------------------------
// Header and footer
// ---------------------------------------------------------------------------

function Wordmark({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("inline-flex items-baseline gap-2", className)} aria-label={`${siteConfig.name} home`}>
      <span className="matra text-[1.6rem] font-bold leading-none" style={{ fontVariationSettings: '"wdth" 80' }}>
        {siteConfig.bnName}
      </span>
      <span className="text-sm font-semibold text-ink-soft">{siteConfig.name}</span>
    </Link>
  );
}

function SiteHeader({ showMissions }: { showMissions: boolean }) {
  const links = [
    { href: "#how", label: "How it works" },
    { href: "#inside", label: "What’s inside" },
    ...(showMissions ? [{ href: "#missions", label: "Missions" }] : []),
    { href: "#plans", label: "Plans" },
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-mist/70 bg-paper/75 backdrop-blur-md supports-[backdrop-filter]:bg-paper/65">
      <div className="mx-auto flex h-16 w-full lg:w-[80%] lg:max-w-none items-center justify-between gap-4 px-4 sm:px-6">
        <Wordmark />
        <nav aria-label="Page" className="hidden items-center gap-1 text-sm font-semibold text-ink-soft md:flex">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="rounded-full px-3 py-1.5 transition-colors hover:bg-mist/60 hover:text-ink">
              {link.label}
            </a>
          ))}
        </nav>
        <ContinueLink fallbackHref="/missions" fallbackLabel="Start free" />
      </div>
    </header>
  );
}

function SiteFooter() {
  const groups = [
    {
      title: "Practise",
      links: [
        { href: "/today", label: "Open the app" },
        { href: "/missions", label: "Missions" },
        { href: "/say", label: "Say it" },
        { href: "/rehearse", label: "Practice calls" },
        { href: "/jam", label: "Jam mode" },
      ],
    },
    {
      title: "Learn",
      links: [
        { href: "/stories", label: "Stories" },
        { href: "/vocabulary", label: "Words" },
        { href: "/fixes", label: "Red pen" },
        { href: "/speaking", label: "Speaking" },
        { href: "/grammar", label: "Grammar" },
      ],
    },
    {
      title: "More",
      links: [
        { href: "/vocabulary/sounds", label: "Sound pairs" },
        { href: "/vocabulary/placement", label: "Placement test" },
        { href: "/progress", label: "Progress" },
        { href: "/pricing", label: "Plans" },
      ],
    },
  ];
  return (
    <footer className="border-t border-mist">
      <div className="mx-auto grid w-full lg:w-[80%] lg:max-w-none gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.3fr_2fr]">
        <div>
          <Wordmark />
          <p className="mt-4 max-w-[34ch] text-sm text-ink-soft">
            {siteConfig.bnName} {siteConfig.name}. English for Bangla speakers, for the moment that’s coming up in your life.
          </p>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {groups.map((group) => (
            <div key={group.title}>
              <h2 className="text-sm font-semibold">{group.title}</h2>
              <ul className="mt-3 space-y-2 text-sm text-ink-soft">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="hover:text-ink">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}

// ---------------------------------------------------------------------------
// Section building blocks

function HeroFixCard({ fix }: { fix: BanglishFix }) {
  return (
    <div aria-hidden className="absolute -right-5 top-16 hidden w-52 sm:block lg:-right-12">
      <div className="sheet animate-bob rotate-2 p-4 shadow-[0_18px_40px_-22px_color-mix(in_srgb,var(--ink)_55%,transparent)] [animation-delay:-2s]">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-redpen">
          <PencilLine className="size-3.5" />
          লাল কলম
        </p>
        <p lang="en" className="mt-1 font-phrase text-ink-soft line-through decoration-redpen decoration-2">
          {fix.wrong}
        </p>
        <p lang="en" className="font-phrase font-semibold">
          {fix.right}
        </p>
      </div>
    </div>
  );
}

function HeroSayCard({ phrase }: { phrase: SayDemoItem }) {
  return (
    <div aria-hidden className="absolute -left-6 top-full -mt-5 hidden w-64 sm:block lg:-left-20">
      <div className="sheet animate-bob -rotate-2 p-4 shadow-[0_18px_40px_-22px_color-mix(in_srgb,var(--ink)_55%,transparent)]">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-ink-soft">
          <MessageSquareQuote className="size-3.5" />
          বলতে চাই: “{phrase.bn}”
        </p>
        <p lang="en" className="mt-1 font-phrase text-[1.05rem] leading-snug">
          {(phrase.variants ?? []).find((v) => v.register === "polite")?.en ?? (phrase.variants ?? [])[0]?.en ?? ""}
        </p>
        <p className="mt-2 flex gap-1 text-[0.7rem] font-semibold">
          <span className="rounded-full bg-paper px-2 py-0.5 text-ink-soft">casual</span>
          <span className="rounded-full bg-ink px-2 py-0.5 text-paper">polite</span>
          <span className="rounded-full bg-paper px-2 py-0.5 text-ink-soft">formal</span>
        </p>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------

function HowStep({ n, title, bn, children }: { n: number; title: string; bn: string; children: ReactNode }) {
  return (
    <li className="landing-reveal flex flex-col">
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-marigold text-[1.6rem] font-extrabold leading-none text-on-marigold" style={{ fontVariationSettings: '"wdth" 75' }}>
          {toBanglaDigits(n)}
        </span>
        <span aria-hidden className="h-px flex-1 bg-current opacity-20" />
      </div>
      <h3 className="mt-5 text-h3">{title}</h3>
      <p className="font-semibold text-marigold">{bn}</p>
      <div className="mt-2 flex flex-1 flex-col opacity-85">{children}</div>
    </li>
  );
}

function HowVisual({ children }: { children: ReactNode }) {
  return (
    <div aria-hidden className="landing-glass mt-5 rounded-control p-4">
      {children}
    </div>
  );
}

function Waveform({ bars, className }: { bars: number; className?: string }) {
  return (
    <span aria-hidden className={cn("flex items-center justify-between gap-[2px] overflow-hidden", className)}>
      {Array.from({ length: bars }, (_, i) => (
        <span
          key={i}
          className="animate-wave w-[3px] shrink-0 rounded-full bg-current"
          style={{
            height: `${30 + ((i * 37) % 70)}%`,
            animationDelay: `${(i % 7) * -0.16}s`,
            opacity: 0.35 + ((i * 13) % 50) / 100,
          }}
        />
      ))}
    </span>
  );
}

function BentoCard({
  href,
  icon: Icon,
  bn,
  title,
  stat,
  text,
  cta,
  className,
  children,
}: {
  href: string;
  icon: typeof BookOpen;
  bn: string;
  title: string;
  stat?: string;
  text: string;
  cta: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <article className={cn("sheet landing-lift landing-reveal group relative flex flex-col overflow-hidden p-6", className)}>
      <div className="flex items-center justify-between gap-3">
        <p className="flex items-center gap-2 text-sm font-semibold text-ink-soft">
          <span className="grid size-8 place-items-center rounded-control bg-paper">
            <Icon className="size-4" aria-hidden />
          </span>
          {bn}
        </p>
        {stat ? <p className="rounded-full bg-leaf-wash px-2.5 py-0.5 text-xs font-semibold text-leaf">{stat}</p> : null}
      </div>
      <h3 className="mt-4 text-h2">
        <Link href={href} className="after:absolute after:inset-0 after:z-10 after:content-['']">
          {title}
        </Link>
      </h3>
      <p className="mt-1.5 text-[0.98rem] text-ink-soft">{text}</p>
      {children ? (
        <div aria-hidden className="mt-5 flex-1">
          {children}
        </div>
      ) : null}
      <p aria-hidden className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold">
        {cta}
        <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
      </p>
    </article>
  );
}

function StoryVisual({
  story,
  word,
}: {
  story: { title: string; bnTitle: string; segments: Segment[] };
  word: Word | null;
}) {
  const tapped = word?.lemma.toLowerCase();
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_15rem] sm:items-start">
      <div className="rounded-control bg-paper p-4">
        <p className="text-sm font-semibold text-ink-soft">{story.bnTitle}</p>
        <p className="mt-2 font-phrase text-[1.05rem] leading-[1.9]">
          {story.segments.map((segment, i) =>
            segment.kind === "word" ? (
              <span key={i} lang="en" className={cn("story-word", segment.text.toLowerCase() === tapped && "bg-marigold-wash")}>
                {segment.text}
              </span>
            ) : (
              <span key={i}>{segment.text}</span>
            ),
          )}
        </p>
      </div>
      {word ? (
        <div className="relative rounded-control bg-sheet p-4 shadow-[inset_0_0_0_1px_var(--mist),0_16px_36px_-22px_color-mix(in_srgb,var(--ink)_50%,transparent)] sm:mt-8">
          <span className="absolute -top-1.5 left-6 size-3 rotate-45 bg-sheet shadow-[-1px_-1px_0_0_var(--mist)] sm:-left-1.5 sm:top-6 sm:shadow-[-1px_1px_0_0_var(--mist)]" />
          <p className="flex items-center justify-between gap-2">
            <span lang="en" className="font-phrase text-[1.2rem] font-semibold">
              {word.lemma}
            </span>
            <span className="grid size-7 place-items-center rounded-full bg-paper">
              <Volume2 className="size-3.5 text-ink-soft" />
            </span>
          </p>
          <p className="text-sm text-ink-soft">
            {[word.stress, word.banglaPronunciation].filter(Boolean).join(" · ")}
          </p>
          <p className="mt-2 font-semibold">{word.meanings?.[0]?.bnMeaning ?? ""}</p>
          {word.chunks?.[0] ? (
            <p className="mt-2 rounded-md bg-paper px-2 py-1 text-sm">
              <span lang="en" className="font-phrase">
                {word.chunks[0].en}
              </span>
              <span className="text-ink-soft"> · {word.chunks[0].bn}</span>
            </p>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function CallVisual({ call }: { call: NonNullable<Landing["call"]> }) {
  const initial = call.partner.name.replace(/^(Mr|Ms|Mrs|Dr)\.?\s+/, "").charAt(0);
  return (
    <div className="rounded-control bg-ink p-4 text-paper dark:bg-paper dark:text-ink">
      <div className="flex items-center gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-marigold font-bold text-on-marigold">{initial}</span>
        <span className="min-w-0 leading-tight">
          <span className="block truncate text-sm font-semibold">{call.partner.name}</span>
          <span className="block truncate text-xs opacity-70">{call.partner.role}</span>
        </span>
        <span className="ml-auto inline-flex items-center gap-1.5 text-xs font-semibold opacity-80">
          <span className="animate-ring size-2 rounded-full bg-marigold" />
          {call.answer?.seconds ? `${call.answer.seconds}s` : "Live"}
        </span>
      </div>
      <p lang="en" className="mt-3 font-phrase text-[1.05rem] leading-snug">
        “{call.question.en}”
      </p>
      {call.question.bn ? <p className="text-xs opacity-70">{call.question.bn}</p> : null}
      <Waveform bars={22} className="mt-4 h-7 text-marigold" />
      {call.answer?.hints?.length ? (
        <div className="mt-3 flex flex-wrap gap-1">
          {call.answer.hints.slice(0, 2).map((hint) => (
            <span key={hint} lang="en" className="landing-glass rounded-full px-2 py-0.5 text-xs">
              {hint}
            </span>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function FixesVisual({ fixes }: { fixes: BanglishFix[] }) {
  return (
    <ul className="space-y-2">
      {fixes.slice(0, 3).map((fix) => (
        <li key={fix.id} className="rounded-control bg-paper px-3 py-2.5">
          <p lang="en" className="font-phrase text-[0.98rem] text-ink-soft line-through decoration-redpen decoration-2 [text-decoration-skip-ink:none]">
            {fix.wrong}
          </p>
          <p lang="en" className="font-phrase font-semibold">
            {fix.right}
          </p>
        </li>
      ))}
    </ul>
  );
}

function RegistersVisual({ phrase }: { phrase: SayDemoItem }) {
  return (
    <div className="rounded-control bg-paper p-3">
      <p className="text-sm font-semibold">{phrase.bn}</p>
      <ul className="mt-2 space-y-1.5">
        {(phrase.variants ?? []).map((variant) => (
          <li key={variant.register} className="flex items-baseline gap-2">
            <span
              className={cn(
                "w-14 shrink-0 rounded-full px-1.5 py-0.5 text-center text-[0.7rem] font-semibold",
                variant.register === "polite" ? "bg-ink text-paper" : "bg-sheet text-ink-soft shadow-[inset_0_0_0_1px_var(--mist)]",
              )}
            >
              {variant.register}
            </span>
            <span lang="en" className="font-phrase text-[0.95rem] leading-snug">
              {variant.en}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ReviewVisual({ word }: { word: Word }) {
  const example = word.examples?.[0];
  const gap = example ? example.en.replace(example.answer, "_____") : null;
  return (
    <div className="deck">
      <div className="rounded-sheet bg-sheet p-4 shadow-[inset_0_0_0_1px_var(--mist)]">
        <p className="text-xs font-semibold text-ink-soft">Fill the gap</p>
        {gap ? (
          <p lang="en" className="mt-1 font-phrase text-[1.02rem] leading-snug">
            {gap}
          </p>
        ) : null}
        <p className="mt-1 text-sm text-ink-soft">{example?.bn ?? word.meanings?.[0]?.bnMeaning ?? ""}</p>
        <div className="mt-3 grid grid-cols-4 gap-1 text-center text-[0.7rem] font-semibold">
          {["Again", "Hard", "Good", "Easy"].map((label) => (
            <span key={label} className={cn("rounded-md py-1", label === "Good" ? "bg-leaf text-paper" : "bg-paper text-ink-soft")}>
              {label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function SoundsVisual({ pairs }: { pairs: SoundPair[] }) {
  return (
    <ul className="grid grid-cols-1 gap-1.5 min-[380px]:grid-cols-2">
      {pairs.map((pair) => (
        <li key={pair.id} className="flex items-center justify-between gap-2 rounded-control bg-paper px-3 py-2">
          <span lang="en" className="font-phrase font-semibold">
            {pair.a}
            <span className="mx-1.5 font-sans font-normal text-ink-soft">/</span>
            {pair.b}
          </span>
          <span className="text-xs font-semibold text-ink-soft">{pair.contrast}</span>
        </li>
      ))}
    </ul>
  );
}

function JamVisual() {
  return (
    <div className="flex items-center gap-4 rounded-control bg-paper p-4">
      <span className="animate-ring grid size-12 shrink-0 place-items-center rounded-full bg-marigold text-on-marigold">
        <Play className="ml-0.5 size-5 fill-current" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="flex gap-2 text-xs font-semibold text-ink-soft">
          <span className="rounded-full bg-sheet px-2 py-0.5 shadow-[inset_0_0_0_1px_var(--mist)]">Listen</span>
          <span className="rounded-full bg-ink px-2 py-0.5 text-paper">Repeat</span>
        </p>
        <Waveform bars={20} className="mt-2 h-6 text-ink-soft" />
      </div>
    </div>
  );
}

function PromptVisual({ prompt, seconds }: { prompt: string; seconds: number }) {
  const r = 22;
  const c = 2 * Math.PI * r;
  return (
    <div className="flex items-center gap-4 rounded-control bg-paper p-4">
      <svg viewBox="0 0 56 56" className="size-14 shrink-0 -rotate-90">
        <circle cx="28" cy="28" r={r} fill="none" stroke="var(--mist)" strokeWidth="5" />
        <circle cx="28" cy="28" r={r} fill="none" stroke="var(--marigold)" strokeWidth="5" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * 0.3} />
      </svg>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-ink-soft">{seconds} seconds</p>
        <p lang="en" className="font-phrase leading-snug">
          {prompt}
        </p>
      </div>
    </div>
  );
}

function BanglaTile({ title, icon: Icon, children }: { title: string; icon: typeof BookOpen; children: ReactNode }) {
  return (
    <article className="sheet landing-lift landing-reveal p-5">
      <h3 className="flex items-center gap-2 text-h3">
        <span className="grid size-8 place-items-center rounded-control bg-marigold-wash">
          <Icon className="size-4" aria-hidden />
        </span>
        {title}
      </h3>
      <div className="mt-3">{children}</div>
    </article>
  );
}
