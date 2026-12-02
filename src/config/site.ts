export const siteConfig = {
  name: process.env.NEXT_PUBLIC_APP_NAME ?? "English Fluency",
  tagline: "Build vocabulary. Speak with confidence.",
  description:
    "An English learning tool for Bangla speakers: close the vocabulary gap and speak fluently. Grammar and progress tracking included. No AI.",
  url: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3001",
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1",
} as const;

export const navItems = [
  { href: "/vocabulary", label: "Vocabulary", bn: "শব্দভান্ডার" },
  { href: "/speaking", label: "Speaking", bn: "স্পিকিং" },
  { href: "/grammar", label: "Grammar", bn: "গ্রামার" },
  { href: "/progress", label: "Progress", bn: "অগ্রগতি" },
] as const;
