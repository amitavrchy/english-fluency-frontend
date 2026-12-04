export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME ?? "Bolo",
  bnName: "বলো",
  tagline: "English for the moment that's coming up in your life.",
  description:
    "Prepare for a real interview, visa appointment, client call or trip in short daily sessions, with Bangla explanations. Free to use, with an optional AI interview coach.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3001",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1",
  /**
   * When true, content comes from the bundled demo set in `src/lib/api/demo` instead of the backend.
   * Defaults to true until the backend serves missions, phrases, rehearsals and fixes.
   */
  demoContent: process.env.NEXT_PUBLIC_DEMO_CONTENT !== "false",
  /** english-fluency-ai base URL. Unset: the AI coach (Pro) is shown as coming soon. */
  aiUrl: process.env.NEXT_PUBLIC_AI_URL ?? "",
} as const;

export interface NavItem {
  href: string;
  label: string;
  bn: string;
}

/** Bottom bar on phones, top of the rail on desktop. */
export const primaryNav: NavItem[] = [
  { href: "/today", label: "Today", bn: "আজ" },
  { href: "/say", label: "Say it", bn: "বলতে চাই" },
  { href: "/stories", label: "Stories", bn: "গল্পে শব্দ" },
  { href: "/vocabulary", label: "Words", bn: "শব্দ" },
  { href: "/rehearse", label: "Rehearse", bn: "রিহার্সাল" },
];

/** Phones show the first four in the bottom bar; the rest sit on the More page. */
export const PHONE_TABS = 4;

/** Rail on desktop, the More page on phones. */
export const secondaryNav: (NavItem & { blurb: string })[] = [
  { href: "/missions", label: "Missions", bn: "মিশন", blurb: "Pick the event you're preparing for" },
  { href: "/jam", label: "Jam mode", bn: "জ্যাম মোড", blurb: "Hands-free practice for the bus or a traffic jam" },
  { href: "/fixes", label: "Red pen", bn: "লাল কলম", blurb: "Common Banglish mistakes, corrected" },
  { href: "/speaking", label: "Speaking", bn: "স্পিকিং", blurb: "Shadow native lines and record yourself" },
  { href: "/review", label: "Learn words", bn: "শেখা", blurb: "Today's word session" },
  { href: "/vocabulary/heard", label: "I heard a word", bn: "নতুন শুনলাম", blurb: "Save a word from your day" },
  { href: "/grammar", label: "Grammar", bn: "গ্রামার", blurb: "Short topics by level" },
  { href: "/progress", label: "Progress", bn: "অগ্রগতি", blurb: "Streak, minutes and words" },
  { href: "/pricing", label: "Plans", bn: "প্ল্যান", blurb: "Free and Pro" },
];
