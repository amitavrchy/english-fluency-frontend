/**
 * Plans shown on /pricing. First 30% of every content collection is free without login.
 * Pro unlocks 100% of content for 100 Tk/month via manual bKash Send Money + TrxID approval.
 */
export const plans = [
  {
    id: "free",
    name: "Free",
    price: "৳০",
    period: "forever",
    summary: "First 30% of all content free. No login required.",
    features: [
      "First 30% of stories, words, missions & practice calls",
      "First 30% of Say it phrases, Red Pen & Grammar",
      "Vocabulary placement test",
      "No account or credit card required",
    ],
  },
  {
    id: "pro",
    name: "Pro Monthly",
    price: "৳১০০",
    period: "per month",
    summary: "100% of all content unlocked. Pay with bKash.",
    features: [
      "Unlock 100% of all stories & library series",
      "Full vocabulary dictionary & IELTS 8+ words",
      "All missions, practice calls & speaking drills",
      "All Say it C1/C2 phrases, Red Pen fixes & grammar lessons",
      "Simple manual bKash payment — no auto-renewal",
    ],
  },
] as const;

export const paymentMethods = ["bKash"] as const;
