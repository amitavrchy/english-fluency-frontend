import type { CefrLevel, MissionId, Phrase } from "../types";
import { advancedPhrases } from "./phrases-advanced";
import { extraPhrases } from "./phrases-extra";
import { missionPhrases } from "./phrases-missions";
import { morePhrases } from "./phrases-more";

const basePhrases: Phrase[] = [
  {
    id: "p-late",
    bn: "আমার একটু দেরি হবে",
    roman: ["deri", "deri hobe", "late", "ektu deri"],
    situation: "Running late",
    missionIds: ["office", "client-call"],
    variants: [
      { en: "I'm running a bit late.", register: "casual" },
      { en: "Sorry, I'll be about ten minutes late.", register: "polite" },
      { en: "I apologise, I'm running about ten minutes behind schedule.", register: "formal" },
    ],
  },
  {
    id: "p-repeat",
    bn: "আবার বলবেন, বুঝতে পারিনি",
    roman: ["abar bolben", "bujhini", "bujhte parini", "repeat", "pardon"],
    situation: "You didn't catch it",
    missionIds: ["visa-interview", "job-interview", "client-call", "going-abroad"],
    variants: [
      { en: "Sorry, what was that?", register: "casual" },
      { en: "Sorry, could you say that again?", register: "polite" },
      { en: "I'm sorry, could you repeat the question, please?", register: "formal", note: "Safe in any interview. Asking is better than guessing." },
    ],
  },
  {
    id: "p-intro",
    bn: "আমি রাহিম, ঢাকা থেকে এসেছি",
    roman: ["ami", "porichoy", "introduce", "myself", "nijer kotha"],
    situation: "Introducing yourself",
    missionIds: ["job-interview", "client-call", "office"],
    variants: [
      { en: "Hi, I'm Rahim. I'm from Dhaka.", register: "casual" },
      { en: "Nice to meet you. I'm Rahim, and I'm from Dhaka.", register: "polite" },
      { en: "Good morning. My name is Rahim, and I'm from Dhaka.", register: "formal", note: "Say “My name is…” or “I'm…”, never “Myself Rahim”." },
    ],
  },
  {
    id: "p-think",
    bn: "একটু ভেবে বলি",
    roman: ["bhebe boli", "vebe", "think", "ektu time"],
    situation: "Buying time to think",
    missionIds: ["job-interview", "ielts-speaking", "visa-interview"],
    variants: [
      { en: "Hmm, let me think.", register: "casual" },
      { en: "That's a good question. Let me think for a second.", register: "polite" },
      { en: "That's an interesting question. If I may take a moment…", register: "formal", note: "A filler that sounds confident, unlike “umm… actually…”." },
    ],
  },
  {
    id: "p-deadline",
    bn: "কবের মধ্যে লাগবে?",
    roman: ["kobe", "deadline", "kobe lagbe", "somoy"],
    situation: "Asking for the deadline",
    missionIds: ["client-call", "office"],
    variants: [
      { en: "When do you need it by?", register: "casual" },
      { en: "What's the deadline for this?", register: "polite" },
      { en: "Could you confirm the expected delivery date?", register: "formal" },
    ],
  },
  {
    id: "p-budget",
    bn: "আপনার বাজেট কত?",
    roman: ["budget", "koto", "dam", "taka", "price"],
    situation: "Talking about money",
    missionIds: ["client-call"],
    variants: [
      { en: "What's your budget?", register: "casual" },
      { en: "Do you have a budget in mind for this?", register: "polite" },
      { en: "Could you share the budget range for this project?", register: "formal" },
    ],
  },
  {
    id: "p-update",
    bn: "কাজ শেষ হলে জানাব",
    roman: ["janabo", "kaj sesh", "update", "let you know"],
    situation: "Promising an update",
    missionIds: ["client-call", "office"],
    variants: [
      { en: "I'll let you know when it's done.", register: "casual" },
      { en: "I'll update you as soon as it's finished.", register: "polite" },
      { en: "I will notify you once the work is complete.", register: "formal" },
    ],
  },
  {
    id: "p-help",
    bn: "একটু সাহায্য করবেন?",
    roman: ["sahajjo", "help", "korben", "ektu"],
    situation: "Asking a stranger for help",
    missionIds: ["going-abroad"],
    variants: [
      { en: "Can you help me?", register: "casual" },
      { en: "Excuse me, could you help me for a moment?", register: "polite" },
      { en: "Excuse me, I wonder if you could help me.", register: "formal" },
    ],
  },
  {
    id: "p-where",
    bn: "এটা কোথায়?",
    roman: ["kothay", "where", "rasta", "jabo"],
    situation: "Asking for directions",
    missionIds: ["going-abroad"],
    variants: [
      { en: "Where's the bus stop?", register: "casual" },
      { en: "Excuse me, how do I get to the bus stop?", register: "polite" },
      { en: "Could you tell me the way to the bus stop, please?", register: "formal" },
    ],
  },
  {
    id: "p-study",
    bn: "আমি সেখানে পড়াশোনা করতে যাচ্ছি",
    roman: ["porashona", "study", "university", "student"],
    situation: "Purpose of travel",
    missionIds: ["visa-interview"],
    variants: [
      { en: "I'm going there to study.", register: "casual" },
      { en: "I've been accepted to study Computer Science at the University of Leeds.", register: "formal", note: "Officers want one clear sentence: what, where, when." },
    ],
  },
  {
    id: "p-return",
    bn: "পড়া শেষে দেশে ফিরে আসব",
    roman: ["fire asbo", "return", "deshe", "come back"],
    situation: "Plans after your studies",
    missionIds: ["visa-interview"],
    variants: [
      { en: "I'll come back home after I finish.", register: "casual" },
      { en: "After my degree, I plan to return to Bangladesh and work in my family's business.", register: "formal", note: "Name a concrete reason to return: a job, family or business." },
    ],
  },
  {
    id: "p-strength",
    bn: "আমি দ্রুত শিখতে পারি",
    roman: ["shikhte pari", "strength", "druto", "fast learner"],
    situation: "Talking about strengths",
    missionIds: ["job-interview"],
    variants: [
      { en: "I pick things up quickly.", register: "casual" },
      { en: "I'm a fast learner. In my last role, I learned our billing software in a week.", register: "formal", note: "Follow every strength with one short example." },
    ],
  },
  {
    id: "p-salary",
    bn: "বেতন নিয়ে আলোচনা করতে চাই",
    roman: ["beton", "salary", "taka", "alochona"],
    situation: "Discussing salary",
    missionIds: ["job-interview"],
    variants: [
      { en: "Can we talk about the salary?", register: "casual" },
      { en: "Could we discuss the salary for this role?", register: "polite" },
      { en: "Based on my experience, I'm expecting a salary in the range of 40 to 45 thousand taka.", register: "formal" },
    ],
  },
  {
    id: "p-noidea",
    bn: "আমি নিশ্চিত না, দেখে জানাচ্ছি",
    roman: ["nishchit na", "jani na", "not sure", "dekhe janacchi"],
    situation: "When you don't know",
    missionIds: ["office", "client-call", "job-interview"],
    variants: [
      { en: "Not sure, let me check.", register: "casual" },
      { en: "I'm not sure, but I'll check and get back to you.", register: "polite" },
      { en: "I don't have that information right now. I'll confirm and get back to you today.", register: "formal" },
    ],
  },
  {
    id: "p-order",
    bn: "আমি একটা কফি নেব",
    roman: ["nebo", "coffee", "order", "khabo", "cha"],
    situation: "Ordering food or drink",
    missionIds: ["going-abroad"],
    variants: [
      { en: "A coffee, please.", register: "casual" },
      { en: "Could I have a medium latte, please?", register: "polite" },
      { en: "I'd like a medium latte to take away, please.", register: "formal" },
    ],
  },
  {
    id: "p-leave",
    bn: "আমি কাল ছুটি নিতে চাই",
    roman: ["chuti", "leave", "kal", "off"],
    situation: "Asking for leave",
    missionIds: ["office"],
    variants: [
      { en: "Can I take tomorrow off?", register: "casual" },
      { en: "Would it be okay if I took tomorrow off?", register: "polite" },
      { en: "I'd like to request a day's leave tomorrow for a family matter.", register: "formal" },
    ],
  },
];

/** Longer, more formal phrases sit higher. Advanced phrases carry their own level. */
const phraseLevel = (phrase: Phrase): CefrLevel => {
  if (phrase.level) return phrase.level;
  const longest = Math.max(...phrase.variants.map((variant) => variant.en.split(" ").length));
  const formal = phrase.variants.some((variant) => variant.register === "formal");
  if (longest >= 13 || (formal && longest >= 10)) return "B2";
  if (longest >= 8 || formal) return "B1";
  return "A2";
};

/** Phrases that also serve the newer missions. */
const alsoFor: Record<string, MissionId[]> = {
  "pa-meet-halfway": ["salary-talk", "lead-meetings"],
  "pa-best-offer": ["salary-talk"],
  "pa-in-writing": ["salary-talk", "lead-meetings"],
  "px-salary-ask": ["salary-talk"],
  "pa-walk-away": ["salary-talk"],
  "pa-leverage": ["salary-talk", "lead-meetings"],
  "px-visa-purpose": ["study-abroad"],
  "px-return-plan": ["study-abroad"],
  "px-documents-ready": ["study-abroad", "settle-abroad"],
  "pa-sponsor": ["study-abroad"],
  "pa-hedge": ["study-abroad", "ielts-writing"],
  "pa-dont-know": ["study-abroad", "public-speaking"],
  "pa-both-sides": ["ielts-writing"],
  "pa-correlation": ["ielts-writing"],
  "px-cause-effect": ["ielts-writing"],
  "px-solution-suggest": ["ielts-writing"],
  "px-nuanced-view": ["ielts-writing"],
  "pa-park-it": ["lead-meetings"],
  "pa-sum-up": ["lead-meetings"],
  "pa-who-owns": ["lead-meetings"],
  "px-timebox": ["lead-meetings"],
  "px-action-points": ["lead-meetings"],
  "px-open-talk": ["public-speaking"],
  "px-anecdote": ["public-speaking"],
  "px-rhetorical": ["public-speaking"],
  "px-wrap-up": ["public-speaking"],
  "px-handle-hostile": ["public-speaking"],
  "px-call-to-action": ["public-speaking"],
  "px-card": ["settle-abroad"],
  "px-wifi": ["settle-abroad"],
  "px-lost": ["settle-abroad"],
  "px-allergic": ["settle-abroad"],
  "px-parcel": ["settle-abroad"],
  "px-confirm-booking": ["settle-abroad"],
};

export const demoPhrases: Phrase[] = [...basePhrases, ...morePhrases, ...advancedPhrases, ...extraPhrases, ...missionPhrases].map((phrase) => ({
  ...phrase,
  missionIds: [...phrase.missionIds, ...(alsoFor[phrase.id] ?? [])],
  level: phraseLevel(phrase),
}));
