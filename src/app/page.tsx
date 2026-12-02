import Link from "next/link";
import { navItems, siteConfig } from "@/config/site";

const blurbs: Record<string, string> = {
  "/vocabulary": "Learn the most useful words first, with Bangla meanings, IPA, audio and spaced repetition.",
  "/speaking": "Shadowing, fluency drills and timed speaking prompts to remove hesitation.",
  "/grammar": "Short lessons explained in Bangla and English, with instant rule-based checking.",
  "/progress": "Daily goals, streaks and your vocabulary and speaking growth.",
};

export default function HomePage() {
  return (
    <div>
      <section className="mb-10">
        <h1 className="text-h1">{siteConfig.tagline}</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Two things hold most Bangla speakers back in English: not enough words, and not enough
          speaking practice. Start with those, and grow grammar alongside.
        </p>
      </section>
      <div className="grid gap-4 sm:grid-cols-2">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-xl border border-border bg-card p-5 transition-shadow hover:shadow-md"
          >
            <h2 className="text-h3">
              {item.label} <span className="text-muted-foreground">· {item.bn}</span>
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{blurbs[item.href]}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}
