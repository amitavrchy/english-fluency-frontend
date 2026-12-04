import { BookOpenText, Check, GraduationCap, Headphones, MessageSquareQuote, PencilLine, PhoneCall, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { siteConfig } from "@/config/site";
import { plans } from "@/config/plans";
import {
  listAllWords,
  listFixes,
  listGrammarTopics,
  listMissions,
  listRehearsals,
  listStories,
  searchPhrases,
} from "@/lib/api/endpoints";
import { toBanglaDigits } from "@/lib/learner/logic";
import { ContinueLink } from "./landing-continue";

export const metadata: Metadata = {
  title: { absolute: `${siteConfig.name} (${siteConfig.bnName}): English for the moment coming up in your life` },
  description: siteConfig.description,
};

/** Counts come from the real content, so the page never overstates what is inside. */
async function contentCounts() {
  if (!siteConfig.demoContent) return null;
  const [words, stories, missions, calls, phrases, fixes, grammar] = await Promise.all([
    listAllWords(),
    listStories(),
    listMissions(),
    listRehearsals(),
    searchPhrases({}),
    listFixes(),
    listGrammarTopics(),
  ]);
  return {
    words: words.length,
    stories: stories.length,
    missions,
    calls: calls.length,
    phrases: phrases.length,
    fixes: fixes.length,
    grammar: grammar.items.length,
  };
}

const round = (value: number) => (value >= 1000 ? `${Math.floor(value / 100) * 100}+` : `${value}`);

export default async function LandingPage() {
  const counts = await contentCounts();
  const pro = plans.find((plan) => plan.id === "pro");

  return (
    <div className="bg-paper text-ink">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6">
        <Link href="/" className="inline-flex items-baseline gap-2" aria-label={`${siteConfig.name} home`}>
          <span className="matra text-[1.7rem] font-bold" style={{ fontVariationSettings: '"wdth" 80' }}>
            {siteConfig.bnName}
          </span>
          <span className="text-sm font-semibold text-ink-soft">{siteConfig.name}</span>
        </Link>
        <nav aria-label="Page" className="hidden items-center gap-6 text-sm font-semibold text-ink-soft md:flex">
          <a href="#how" className="hover:text-ink">How it works</a>
          <a href="#inside" className="hover:text-ink">What’s inside</a>
          <a href="#plans" className="hover:text-ink">Plans</a>
        </nav>
        <ContinueLink fallbackHref="/missions" fallbackLabel="Start free" />
      </header>

      <main>
        {/* Hero: the countdown to a real moment is the product's core idea. */}
        <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-6 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:pb-24 lg:pt-12">
          <div>
            <p className="font-semibold text-ink-soft">বাংলাভাষীদের জন্য ইংরেজি, জীবনের আসল মুহূর্তের প্রস্তুতি</p>
            <h1 className="matra mt-4 text-[clamp(2.4rem,1.6rem+3.6vw,4.4rem)] font-extrabold leading-[1.02]" style={{ fontVariationSettings: '"wdth" 82' }}>
              Your interview is in 12 days. Your English will be ready.
            </h1>
            <p className="mt-5 max-w-[46ch] text-[1.15rem] text-ink-soft">
              Pick the moment you’re preparing for: a job interview, a visa appointment, a client call, IELTS or a new life abroad.{" "}
              {siteConfig.name} turns the days you have left into a short plan for each day, explained in Bangla.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/missions" className="btn btn-marigold">Choose my moment</Link>
              <Link href="/stories" className="btn btn-quiet">Read a story first</Link>
            </div>
            <p className="mt-4 text-sm text-ink-soft">Free. No sign-up needed to start. Works on any phone.</p>
          </div>

          <div aria-hidden className="relative sm:pb-20">
            <div className="sheet mx-auto max-w-sm p-6 shadow-[0_24px_60px_-28px_rgba(27,36,89,0.45)]">
              <p className="text-sm font-semibold text-ink-soft">চাকরির ইন্টারভিউ</p>
              <p className="mt-1 flex items-baseline gap-2">
                <span className="text-[4.5rem] font-extrabold leading-none" style={{ fontVariationSettings: '"wdth" 75' }}>
                  {toBanglaDigits(12)}
                </span>
                <span className="text-lg font-semibold">দিন বাকি</span>
              </p>
              <span className="mt-2 block h-2 w-28 rounded-full bg-marigold" />
              <p className="mt-6 text-sm font-semibold text-ink-soft">Today, 11 minutes</p>
              <ul className="mt-2 space-y-2">
                {[
                  { icon: MessageSquareQuote, text: "Introduce yourself without “Myself…”", done: true },
                  { icon: PencilLine, text: "Red pen: interview mistakes", done: true },
                  { icon: PhoneCall, text: "Practice call: the HR round", done: false },
                ].map((step) => (
                  <li key={step.text} className="flex items-center gap-3 rounded-control bg-paper px-3 py-2.5">
                    <step.icon className="size-4 shrink-0 text-ink-soft" />
                    <span className={step.done ? "flex-1 text-ink-soft line-through decoration-leaf decoration-2" : "flex-1 font-semibold"}>{step.text}</span>
                    {step.done ? <Check className="size-4 text-leaf" /> : null}
                  </li>
                ))}
              </ul>
            </div>
            <div className="sheet absolute bottom-0 left-0 hidden max-w-[15rem] -rotate-2 p-4 sm:block lg:-left-6">
              <p className="text-sm text-ink-soft">বলতে চাই: “দেরি হবে”</p>
              <p className="font-phrase text-[1.05rem]">I’m running about 15 minutes late.</p>
            </div>
          </div>
        </section>

        {/* How it works: a real sequence, so it is numbered. */}
        <section id="how" aria-labelledby="how-title" className="bg-ink text-paper">
          <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
            <h2 id="how-title" className="text-h1">How it works</h2>
            <ol className="mt-10 grid gap-8 md:grid-cols-3">
              {[
                { title: "Pick your moment and its date", bn: "কী আর কবে", text: "Interview, visa, client call, IELTS, a presentation, a doctor’s visit abroad. Each mission knows the words, phrases and conversations it needs." },
                { title: "Do today’s plan in about 10 minutes", bn: "প্রতিদিন অল্প অল্প", text: "Phrases, words, a story and a quick drill, spread so you finish everything with a day to spare. Word reviews are timed for your date." },
                { title: "Rehearse the real conversation", bn: "আসল কথোপকথনের মহড়া", text: "A practice call plays the interviewer or officer. You answer out loud against the clock, then play back and compare." },
              ].map((step, i) => (
                <li key={step.title} className="border-t border-paper/20 pt-5">
                  <span className="text-[2.6rem] font-extrabold leading-none text-marigold" style={{ fontVariationSettings: '"wdth" 75' }}>
                    {toBanglaDigits(i + 1)}
                  </span>
                  <h3 className="mt-3 text-h3">{step.title}</h3>
                  <p className="text-paper/70">{step.bn}</p>
                  <p className="mt-2 text-paper/85">{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* What's inside */}
        <section id="inside" aria-labelledby="inside-title" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <h2 id="inside-title" className="text-h1">What’s inside</h2>
          <p className="mt-2 max-w-[60ch] text-ink-soft">Everything is written for Bangla speakers, with explanations in Bangla and filters from A1 to C2.</p>

          <div className="mt-10 grid gap-x-10 gap-y-12 md:grid-cols-2">
            <Feature
              icon={BookOpenText}
              title="গল্পে শব্দ: words inside stories"
              stat={counts ? `${round(counts.words)} words, ${counts.stories} stories` : undefined}
            >
              Bangla stories with English words woven in, from office politics to a courtroom drama. Tap a word for its meaning, then check yourself at the end.
              <p className="mt-3 rounded-control bg-sheet px-4 py-3 font-phrase text-[1.05rem] leading-relaxed">
                জার্মান ম্যানেজার জিজ্ঞেস করলেন, তাঁর গলা খুব <span className="story-word">skeptical</span>। নুসরাত ঠান্ডা মাথায় একটা{" "}
                <span className="story-word">compelling</span> উত্তর দিল।
              </p>
            </Feature>
            <Feature icon={MessageSquareQuote} title="Say it: type it in Bangla or Banglish" stat={counts ? `${counts.phrases} phrases` : undefined}>
              Type “deri hobe” or “বেতন কত” and get the English, casual, polite and formal, with a note on when to use which.
            </Feature>
            <Feature icon={PhoneCall} title="Practice calls" stat={counts ? `${counts.calls} calls` : undefined}>
              HR rounds, visa officers, angry customers, landlords, press conferences. Hints when you freeze, a timer, and your recording to play back.
            </Feature>
            <Feature icon={GraduationCap} title="Grammar that changes how you speak" stat={counts ? `${counts.grammar} lessons` : undefined}>
              Each lesson compares English with Bangla, shows the mistakes we actually make, and ends with a short check.
            </Feature>
            <Feature icon={PencilLine} title="Red pen" stat={counts ? `${counts.fixes} fixes` : undefined}>
              “Myself Rafi”, “do the needful”, “I am having fever”: English that sounds right in Bangla but confuses everyone else, corrected and explained.
            </Feature>
            <Feature icon={Headphones} title="Listen and speak">
              Shadow native lines, train your ear on sounds Bangla doesn’t have (v and w, s and sh), and use Jam mode hands-free on the bus.
            </Feature>
          </div>
        </section>

        {/* Missions */}
        {counts ? (
          <section aria-labelledby="missions-title" className="border-y border-mist bg-sheet">
            <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
              <h2 id="missions-title" className="text-h2">Built around {counts.missions.length} real moments</h2>
              <ul className="mt-6 flex flex-wrap gap-2">
                {counts.missions.map((mission) => (
                  <li key={mission.id}>
                    <Link href="/missions" className="inline-block rounded-full bg-paper px-4 py-2 font-semibold shadow-[inset_0_0_0_1.5px_var(--mist)] hover:shadow-[inset_0_0_0_1.5px_var(--ink-soft)]">
                      {mission.bnTitle}
                      <span className="ml-2 font-normal text-ink-soft">{mission.title}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ) : null}

        {/* Plans */}
        <section id="plans" aria-labelledby="plans-title" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 id="plans-title" className="text-h1">Free to learn. Pay only for the AI coach.</h2>
              <p className="mt-3 max-w-[52ch] text-ink-soft">
                Every mission, story, word, phrase, practice call and lesson is free, with no ads. If you want an AI coach to review your practice interviews, Pro adds that.
              </p>
            </div>
            <div className="rounded-sheet bg-ink p-6 text-paper">
              <p className="flex items-center gap-2 font-semibold text-marigold">
                <Sparkles className="size-4" aria-hidden />
                {pro?.name}
              </p>
              <p className="mt-2">
                <span className="text-[2.6rem] font-extrabold leading-none" style={{ fontVariationSettings: '"wdth" 80' }}>{pro?.price}</span>
                <span className="ml-2 opacity-75">{pro?.period}</span>
              </p>
              <ul className="mt-4 space-y-1.5">
                {pro?.features.slice(0, 4).map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <Check className="mt-1 size-4 shrink-0 text-marigold" aria-hidden />
                    {feature}
                  </li>
                ))}
              </ul>
              <Link href="/pricing" className="btn btn-marigold mt-6">See plans</Link>
            </div>
          </div>
        </section>

        {/* Closing call to action */}
        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <div className="sheet flex flex-wrap items-center justify-between gap-6 p-8">
            <div>
              <h2 className="text-h2">কোন মুহূর্তের জন্য প্রস্তুতি নিচ্ছেন?</h2>
              <p className="text-ink-soft">Choose it, set the date, and today’s plan is ready in a few seconds.</p>
            </div>
            <Link href="/missions" className="btn btn-ink">Choose my moment</Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-mist">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm text-ink-soft sm:px-6">
          <p>
            {siteConfig.bnName} {siteConfig.name}. English for Bangla speakers.
          </p>
          <nav aria-label="Footer" className="flex flex-wrap gap-5">
            <Link href="/today" className="hover:text-ink">Open the app</Link>
            <Link href="/stories" className="hover:text-ink">Stories</Link>
            <Link href="/grammar" className="hover:text-ink">Grammar</Link>
            <Link href="/pricing" className="hover:text-ink">Plans</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}

function Feature({
  icon: Icon,
  title,
  stat,
  children,
}: {
  icon: typeof BookOpenText;
  title: string;
  stat?: string;
  children: React.ReactNode;
}) {
  return (
    <article>
      <Icon className="size-6 text-ink-soft" aria-hidden />
      <h3 className="mt-3 text-h3">{title}</h3>
      {stat ? <p className="text-sm font-semibold text-leaf">{stat}</p> : null}
      <div className="mt-2 text-ink-soft">{children}</div>
    </article>
  );
}
