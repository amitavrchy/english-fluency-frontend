/**
 * Plans shown on /pricing. Everything is free except the AI Interview Coach, which runs on
 * english-fluency-ai and costs real money per review. Prices are suggested starting points
 * for Bangladesh; change them here. Payment (bKash, Nagad, card) is handled by the backend.
 */
export const plans = [
  {
    id: "free",
    name: "Free",
    price: "৳০",
    period: "forever",
    summary: "The whole app, free. No ads, no word limits.",
    features: [
      "All missions with daily countdown plans",
      "Say it phrase finder in Bangla and Banglish",
      "Practice calls with recording and playback",
      "গল্পে শব্দ stories, word sessions and placement test",
      "Red pen, sound pairs, jam mode, shadowing",
      "Streaks, goals and progress calendar",
    ],
  },
  {
    id: "pro",
    name: "Pro: AI Interview Coach",
    price: "৳৩৯৯",
    period: "a month",
    summary: "An AI review after every practice call.",
    features: [
      "Score out of 100 and an interview-readiness rating",
      "Content, structure, grammar, vocabulary, fluency and tone, each scored",
      "Exact phrases to fix, explained in Bangla",
      "A better version of every answer, in your own words",
      "Up to 10 AI reviews a day",
    ],
  },
  {
    id: "sprint",
    name: "Interview sprint",
    price: "৳১৪৯",
    period: "once, for 7 days",
    summary: "Pro for one week before a big day. No auto-renewal.",
    features: ["Everything in Pro for 7 days", "Pay once with bKash or Nagad"],
  },
] as const;

export const paymentMethods = ["bKash", "Nagad", "Card"] as const;
