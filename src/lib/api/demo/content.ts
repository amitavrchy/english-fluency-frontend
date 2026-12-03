import { moreGrammar, morePrompts, moreShadowing } from "./content-more";
import { grammarLessons } from "./grammar";
import { extraPrompts, extraShadowing } from "./speaking-extra";
import type { GrammarTopicSummary, ShadowingSentence, SpeakingPrompt } from "../types";

export { demoWords } from "./words";

const baseShadowing: ShadowingSentence[] = [
  { id: "s1", text: "Could you tell me a bit more about the role?", bnTranslation: "পদটি সম্পর্কে আরেকটু বলবেন?", ipa: null, audioUrl: "", durationMs: 2600, level: "A2", topic: "Interview" },
  { id: "s2", text: "I've been working as a sales executive for two years.", bnTranslation: "আমি দুই বছর ধরে সেলস এক্সিকিউটিভ হিসেবে কাজ করছি।", ipa: null, audioUrl: "", durationMs: 3000, level: "B1", topic: "Interview" },
  { id: "s3", text: "I'm here to study for a master's degree in public health.", bnTranslation: "আমি পাবলিক হেলথে মাস্টার্স করতে এসেছি।", ipa: null, audioUrl: "", durationMs: 3200, level: "B1", topic: "Visa" },
  { id: "s4", text: "Sorry, could you say that again a little slower?", bnTranslation: "দুঃখিত, আরেকটু ধীরে আবার বলবেন?", ipa: null, audioUrl: "", durationMs: 2800, level: "A2", topic: "Everyday" },
  { id: "s5", text: "Let me check and get back to you by this evening.", bnTranslation: "দেখে আজ সন্ধ্যার মধ্যে জানাচ্ছি।", ipa: null, audioUrl: "", durationMs: 2800, level: "B1", topic: "Office" },
  { id: "s6", text: "Which gate does the flight to Toronto leave from?", bnTranslation: "টরন্টোর ফ্লাইট কোন গেট থেকে ছাড়বে?", ipa: null, audioUrl: "", durationMs: 2900, level: "B1", topic: "Travel" },
];

export const demoShadowing: ShadowingSentence[] = [...baseShadowing, ...moreShadowing, ...extraShadowing];

const basePrompts: SpeakingPrompt[] = [
  { id: "pr1", prompt: "Tell me about your biggest strength, with one example.", bnPrompt: "আপনার সবচেয়ে বড় গুণ কী? একটা উদাহরণ দিন।", topic: "Interview", level: "B1", prepSeconds: 15, speakSeconds: 60, usefulPhrases: [{ en: "One thing I'm good at is…" }, { en: "For example, last year…" }, { en: "Because of that…", bn: "এর ফলে…" }] },
  { id: "pr2", prompt: "Describe a place in your city you like to visit.", bnPrompt: "আপনার শহরের একটি প্রিয় জায়গার কথা বলুন।", topic: "IELTS Part 2", level: "B1", prepSeconds: 60, speakSeconds: 120, usefulPhrases: [{ en: "The place I'd like to talk about is…" }, { en: "What I love about it is…" }, { en: "The last time I went…" }] },
  { id: "pr3", prompt: "Explain to a client why the project needs two more days.", bnPrompt: "ক্লায়েন্টকে বুঝিয়ে বলুন কেন আরও দুই দিন লাগবে।", topic: "Client call", level: "B2", prepSeconds: 20, speakSeconds: 45, usefulPhrases: [{ en: "I wanted to give you a quick update…" }, { en: "To get it right, I need…" }, { en: "You'll have it by…" }] },
  { id: "pr4", prompt: "Introduce yourself to a new team at work.", bnPrompt: "নতুন টিমের কাছে নিজের পরিচয় দিন।", topic: "Office", level: "A2", prepSeconds: 15, speakSeconds: 40, usefulPhrases: [{ en: "Hi everyone, I'm…" }, { en: "I'll be working on…" }, { en: "Feel free to…" }] },
];

export const demoPrompts: SpeakingPrompt[] = [...basePrompts, ...morePrompts, ...extraPrompts];

const baseGrammar: GrammarTopicSummary[] = [
  { id: "g1", slug: "present-simple-vs-continuous", title: "I work vs I am working", bnTitle: "সাধারণ বর্তমান বনাম চলমান বর্তমান", level: "A2" },
  { id: "g2", slug: "questions-word-order", title: "Word order in questions", bnTitle: "প্রশ্নে শব্দের ক্রম", level: "A2" },
  { id: "g3", slug: "articles", title: "A, an and the", bnTitle: "আর্টিকেল: কখন কোনটা", level: "A2" },
  { id: "g4", slug: "present-perfect", title: "I have done vs I did", bnTitle: "প্রেজেন্ট পারফেক্ট", level: "B1" },
  { id: "g5", slug: "polite-requests", title: "Could you… / Would you mind…", bnTitle: "ভদ্রভাবে অনুরোধ", level: "B1" },
  { id: "g6", slug: "prepositions-time", title: "In, on and at for time", bnTitle: "সময়ের প্রিপোজিশন", level: "A2" },
  { id: "g7", slug: "conditionals", title: "If I had… I would…", bnTitle: "শর্তসাপেক্ষ বাক্য", level: "B2" },
  { id: "g8", slug: "reported-speech", title: "He said that…", bnTitle: "পরোক্ষ উক্তি", level: "B2" },
];

const listed = [...baseGrammar, ...moreGrammar];
const lessonTopics: GrammarTopicSummary[] = grammarLessons
  .filter((item) => !listed.some((topic) => topic.slug === item.slug))
  .map((item, i) => ({ id: `gl${i + 1}`, slug: item.slug, title: item.title, bnTitle: item.bnTitle, level: item.level }));

export const demoGrammar: GrammarTopicSummary[] = [...listed, ...lessonTopics];
export { grammarLessons };
