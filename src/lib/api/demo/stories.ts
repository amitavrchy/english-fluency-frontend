import type { PlacementSet, SoundPair, Story } from "../types";
import { moreSoundPairs } from "./content-more";
import { moreStories } from "./stories-more";

/**
 * Original stories. Each English target word is marked [[form in the story|word id]],
 * so the reader can open the word and the quiz can blank it out.
 */
const baseStories: Story[] = [
  {
    id: "rumana-interview",
    title: "Rumana's first interview",
    bnTitle: "রুমানার প্রথম ইন্টারভিউ",
    blurb: "মিরপুর থেকে গুলশান, একটা ফাইল আর অনেকখানি ভয়।",
    level: "B1",
    minutes: 5,
    missionId: "job-interview",
    paragraphs: [
      "সকাল সাতটায় রুমানার ঘুম ভাঙল। আজ তার জীবনের প্রথম চাকরির ইন্টারভিউ, গুলশানের একটা সফটওয়্যার কোম্পানিতে। আয়নার সামনে দাঁড়িয়ে সে নিজেকে বলল, “আমি [[confident|w-confident]]।” কথাটা নিজের কানেই কেমন যেন ফাঁপা শোনাল।",
      "বাসে বসে সে ফাইলটা আবার খুলল। পড়াশোনার পাশাপাশি দুই বছর টিউশনি করেছে, একটা এনজিওতে ছয় মাস ইন্টার্নশিপ। ভাবল, এটাকে কি [[experience|w-experience]] বলা যায়? বড় আপা ফোনে বলেছিল, “অবশ্যই যায়। ছোট কাজ থেকেও মানুষ অনেক কিছু শেখে।”",
      "রিসেপশনে আরও চারজন বসে ছিল। পাশের ছেলেটা ফিসফিস করে বলল, “শুনেছি ওরা সবাইকে জিজ্ঞেস করে, তোমার সবচেয়ে বড় [[strength|w-strength]] কী।” রুমানা মনে মনে উত্তর গোছাল: আমি দ্রুত শিখি, আর একবার দায়িত্ব নিলে শেষ না করে ছাড়ি না।",
      "ইন্টারভিউ বোর্ডে ফারজানা ম্যাডাম হাসিমুখে প্রশ্ন করলেন, “ইন্টার্নশিপে তুমি কোন কাজের জন্য [[responsible|w-responsible]] ছিলে?” রুমানা বলল, তিনটা গ্রামের জরিপের ডেটা গোছানোর দায়িত্ব ছিল তার, আর সময়ের আগেই কাজ শেষ করে সে টার্গেট [[achieve|w-achieve]] করেছিল।",
      "তারপর এল কঠিন প্রশ্ন: “তোমার [[weakness|w-weakness]] কী?” রুমানা একটু থেমে সত্যি কথাই বলল: সবার সামনে কথা বলতে তার ভয় লাগে, তাই প্রতি সপ্তাহে ক্লাসে একটা করে প্রেজেন্টেশন দিয়ে সে নিজেকে অভ্যস্ত করছে।",
      "শেষে ম্যাডাম বললেন, “তোমার আগের সুপারভাইজার লিখেছেন, তুমি খুব [[reliable|w-reliable]]। আমাদের টিমে এমন একজন [[colleague|w-colleague]] দরকার।” বের হওয়ার আগে রুমানা বলল, “এই [[opportunity|w-opportunity]]-র জন্য ধন্যবাদ।” বাসে ফেরার পথে সে প্রথমবার টের পেল, ভয়টা আর নেই।",
    ],
  },
  {
    id: "sakib-client",
    title: "Sakib's first client",
    bnTitle: "সাকিবের প্রথম ক্লায়েন্ট",
    blurb: "রাত এগারোটায় কানাডা থেকে মেসেজ: “Can we talk?”",
    level: "B1",
    minutes: 5,
    missionId: "client-call",
    paragraphs: [
      "বগুড়ার ছেলে সাকিব তিন মাস ধরে আপওয়ার্কে প্রপোজাল পাঠাচ্ছে। এক রাতে টরন্টোর এক বেকারির মালিক ড্যানিয়েল লিখলেন, তার একটা ওয়েবসাইট লাগবে, কাল ভিডিও কলে কথা বলা যায় কি না।",
      "কলের শুরুতেই ড্যানিয়েল জানতে চাইলেন, সাকিব কাল সন্ধ্যায় [[available|w-available]] কি না। তারপর কাজের [[requirements|w-requirement]] বললেন: পাঁচটা পেজ, অনলাইন অর্ডার, আর মোবাইলে যেন সুন্দর দেখায়।",
      "“আপনার [[budget|w-budget]] কত?” সাকিব জিজ্ঞেস করল। ড্যানিয়েল হাসলেন, “তুমিই আগে একটা [[estimate|w-estimate]] দাও।” সাকিব হিসাব করে বলল চারশো ডলার, দশ দিনে।",
      "ড্যানিয়েল রাজি হলেন, তবে একটা শর্ত: সামনের মাসের এক তারিখে বেকারির উদ্বোধন, তাই [[deadline|w-deadline]] কোনোভাবেই মিস করা যাবে না। সাকিব বলল, “আমি সময়মতো [[deliver|w-deliver]] করব। কলের পর সব বিস্তারিত লিখে পাঠিয়ে [[confirm|w-confirm]] করে নিচ্ছি।”",
      "পাঁচ দিন পর প্রথম ডিজাইন দেখে ড্যানিয়েল তার [[feedback|w-feedback]] পাঠালেন: রংটা আরেকটু উষ্ণ হলে ভালো হয়। সাকিব এক রাতের মধ্যে ডিজাইনটা [[revise|w-revise]] করে আবার পাঠাল।",
      "নয় দিনের মাথায় সাইট তৈরি। সাকিব কাঁপা হাতে প্রথম [[invoice|w-invoice]] পাঠাল। দশ মিনিট পর নোটিফিকেশন এল: “Paid. Great work, Sakib!” সেদিন রাতে মা জিজ্ঞেস করলেন, এত হাসছিস কেন।",
    ],
  },
  {
    id: "nadia-airport",
    title: "Nadia at Heathrow",
    bnTitle: "হিথ্রোতে নাদিয়া",
    blurb: "প্রথম বিদেশযাত্রা, হারানো ব্যাগ আর এক অচেনা বন্ধু।",
    level: "A2",
    minutes: 4,
    missionId: "going-abroad",
    paragraphs: [
      "চৌদ্দ ঘণ্টার যাত্রা শেষে নাদিয়া লন্ডনের হিথ্রো এয়ারপোর্টে নামল। ইমিগ্রেশনের লম্বা [[queue|w-queue]]-তে দাঁড়িয়ে সে দেখল, কেউ কাউকে ঠেলছে না, সবাই চুপচাপ নিজের পালার অপেক্ষায়।",
      "বেল্টের সামনে আধঘণ্টা দাঁড়িয়ে থাকার পরও তার নীল সুটকেসটা এল না। হেল্প ডেস্কের মহিলা জানালেন, ঢাকা থেকে আসা কিছু [[luggage|w-luggage]] পরের ফ্লাইটে আসবে। এই [[delay|w-delay]]-র জন্য তিনি দুঃখিত।",
      "ফোনের চার্জ প্রায় শেষ, অথচ মামাকে জানাতে হবে। পাশের বেঞ্চে বসা এক বাংলাদেশি আপাকে সে ভয়ে ভয়ে বলল, “Could I [[borrow|w-borrow]] your charger?” আপা হেসে বললেন, “অবশ্যই, আমি তোমাকে [[lend|w-lend]] করছি, তবে বিনিময়ে তোমার গল্প শুনব।”",
      "কাউন্টার থেকে একটা স্যান্ডউইচ কিনে নাদিয়া [[receipt|w-receipt]]-টা যত্ন করে ব্যাগে রাখল। আপা শিখিয়ে দিলেন, ব্যাগ দেরিতে এলে এয়ারলাইন জরুরি জিনিস কেনার খরচ [[refund|w-refund]] করে, তাই রসিদ রাখা জরুরি।",
      "সন্ধ্যায় নাদিয়া পৌঁছাল তার ইউনিভার্সিটির [[accommodation|w-accommodation]]-এ। ছোট একটা ঘর, জানালা দিয়ে বৃষ্টি দেখা যায়। রাত দশটায় দরজায় টোকা: তার নীল সুটকেস এসে গেছে।",
    ],
  },
  {
    id: "tanvir-visa",
    title: "Tanvir at the embassy",
    bnTitle: "দূতাবাসে তানভীর",
    blurb: "তিন মিনিটের ইন্টারভিউ, যার জন্য তিন মাসের প্রস্তুতি।",
    level: "B2",
    minutes: 4,
    missionId: "visa-interview",
    paragraphs: [
      "ভোর ছয়টায় গুলশানের দূতাবাসের সামনে লাইনে দাঁড়িয়ে তানভীর তার ফাইলটা শক্ত করে ধরে রাখল। ভেতরে সব [[documents|w-document]] সাজানো: অফার লেটার, ব্যাংক স্টেটমেন্ট, আইইএলটিএস রেজাল্ট।",
      "কাচের ওপাশের অফিসার প্রথমেই জানতে চাইলেন তার যাত্রার [[purpose|w-purpose]] কী। তানভীর এক বাক্যে বলল: ম্যানচেস্টারে পাবলিক হেলথে মাস্টার্স করতে যাচ্ছে।",
      "“তোমার পড়ার খরচ কে দেবে?” তানভীর জানাল, ইউনিভার্সিটি থেকে সে আংশিক [[scholarship|w-scholarship]] পেয়েছে, যাতে [[tuition|w-tuition]] ফির অর্ধেক হয়ে যায়। বাকিটা তার বাবা [[sponsor|w-sponsor]] করছেন, যিনি নারায়ণগঞ্জে একটা ছোট গার্মেন্টস ফ্যাক্টরি চালান।",
      "শেষ প্রশ্ন: “পড়া শেষে কী করবে?” তানভীর অফিসারের চোখের দিকে তাকিয়ে বলল, “I [[intend|w-intend]] to come back.” তার স্বপ্ন নারায়ণগঞ্জের শ্রমিকদের জন্য একটা স্বাস্থ্যকেন্দ্র।",
      "অফিসার পাসপোর্টটা রেখে দিয়ে বললেন, এক সপ্তাহের মধ্যে খবর পাবে। বাইরে বেরিয়ে তানভীর টের পেল, প্রস্তুতি থাকলে মানুষ সত্যিই [[confident|w-confident]] হয়ে কথা বলতে পারে।",
    ],
  },
  {
    id: "mitu-office",
    title: "Mitu's Monday",
    bnTitle: "মিতুর সোমবার",
    blurb: "নতুন অফিসের প্রথম সপ্তাহ, আর একটা ভুলে যাওয়া মিটিং।",
    level: "B1",
    minutes: 4,
    missionId: "office",
    paragraphs: [
      "মতিঝিলের একটা ব্যাংকে মিতুর চাকরির দ্বিতীয় সপ্তাহ। সোমবার সকালে তার টিম লিড আরিফ ভাই পুরো সপ্তাহের [[schedule|w-schedule]] ইমেইল করলেন: মঙ্গলবার ক্লায়েন্ট মিটিং, বৃহস্পতিবার রিপোর্টের [[deadline|w-deadline]]।",
      "মঙ্গলবার সকালে বনানী থেকে মতিঝিল যেতে দুই ঘণ্টা লেগে গেল। অফিসে ঢুকে মিতু দেখল, মিটিং শুরু হয়ে গেছে। সে সবার সামনে বলল, “I [[apologise|w-apologise]] for being late.”",
      "মিটিংয়ের পর পাশের ডেস্কের [[colleague|w-colleague]] রিয়া হেসে বলল, “চিন্তা কোরো না, প্রথম মাসে সবারই হয়। কাল থেকে আমি তোমাকে [[remind|w-remind]] করে দেব।” মিতু ফোনে অ্যালার্ম দিল, যাতে নিজেই [[remember|w-remember]] রাখতে পারে।",
      "বুধবার বিকেলে মিতু বুঝল, বৃহস্পতিবারের মধ্যে রিপোর্ট শেষ হবে না। ভয়ে ভয়ে সে আরিফ ভাইকে জিজ্ঞেস করল, রিভিউ মিটিংটা শুক্রবার সকালে [[postpone|w-postpone]] করা যায় কি না।",
      "আরিফ ভাই রাজি হলেন, শুধু বললেন, “আগে থেকে জানানোটাই একজন [[responsible|w-responsible]] মানুষের কাজ।” শুক্রবার রিপোর্ট দেখে তিনি তিন লাইনের [[feedback|w-feedback]] দিলেন, যার শেষ লাইন ছিল: “Great first report.”",
    ],
  },
];

export const demoStories: Story[] = [...baseStories, ...moreStories];

/** Placement words by frequency band (own selection), plus made-up words to catch guessing. */
export const demoPlacement: PlacementSet = {
  bands: [
    { from: 1, to: 1000, words: ["answer", "money", "early", "travel", "agree", "kitchen", "teach", "busy", "village", "laugh", "careful", "market", "angry", "decide", "quiet", "hungry"] },
    { from: 1001, to: 2000, words: ["borrow", "salary", "neighbour", "delay", "polite", "repair", "receipt", "guess", "invite", "crowded", "honest", "prepare", "suggest", "nervous", "lazy", "medicine"] },
    { from: 2001, to: 3000, words: ["colleague", "estimate", "reliable", "postpone", "refund", "confident", "queue", "generous", "convenient", "afford", "remind", "complaint", "efficient", "familiar", "bargain", "symptom"] },
    { from: 3001, to: 4000, words: ["tuition", "negotiate", "reluctant", "sponsor", "fluent", "deliberate", "tedious", "humble", "escalate", "genuine", "appraisal", "inconvenience", "prescription", "awkward", "milestone", "summarise"] },
    { from: 4001, to: 5000, words: ["scrutinise", "ambiguous", "coherent", "inevitable", "mundane", "concise", "versatile", "pragmatic", "resilient", "nuance", "plausible", "candour", "scrupulous", "complacent", "lucid", "tangible"] },
  ],
  pseudo: ["blonter", "fasket", "crandle", "mivious", "plestor", "dranquil", "sorbish", "venticate", "glimber", "tranzive", "pendulate", "morsify", "clandish", "obrious", "skelvent", "frumble"],
};

const baseSoundPairs: SoundPair[] = [
  { id: "vw-1", contrast: "v / w", a: "vest", b: "west", bnTip: "v: ওপরের দাঁত নিচের ঠোঁটে। w: দুই ঠোঁট গোল করে “উ”-এর মতো।" },
  { id: "vw-2", contrast: "v / w", a: "vine", b: "wine", bnTip: "v: ওপরের দাঁত নিচের ঠোঁটে। w: দুই ঠোঁট গোল করে “উ”-এর মতো।" },
  { id: "vw-3", contrast: "v / w", a: "vet", b: "wet", bnTip: "v: ওপরের দাঁত নিচের ঠোঁটে। w: দুই ঠোঁট গোল করে “উ”-এর মতো।" },
  { id: "ssh-1", contrast: "s / sh", a: "sip", b: "ship", bnTip: "s: হাসির মতো জিভ সামনে, “স”। sh: ঠোঁট একটু সামনে ঠেলে “শ”।" },
  { id: "ssh-2", contrast: "s / sh", a: "seat", b: "sheet", bnTip: "s: হাসির মতো জিভ সামনে, “স”। sh: ঠোঁট একটু সামনে ঠেলে “শ”।" },
  { id: "ssh-3", contrast: "s / sh", a: "sell", b: "shell", bnTip: "s: হাসির মতো জিভ সামনে, “স”। sh: ঠোঁট একটু সামনে ঠেলে “শ”।" },
  { id: "pf-1", contrast: "p / f", a: "pan", b: "fan", bnTip: "f বাংলা “ফ” নয়: ওপরের দাঁত নিচের ঠোঁটে রেখে বাতাস ছাড়ুন।" },
  { id: "pf-2", contrast: "p / f", a: "pull", b: "full", bnTip: "f বাংলা “ফ” নয়: ওপরের দাঁত নিচের ঠোঁটে রেখে বাতাস ছাড়ুন।" },
  { id: "tth-1", contrast: "t / th", a: "tin", b: "thin", bnTip: "th: জিভের ডগা দুই পাটি দাঁতের মাঝে রেখে বাতাস। বাংলা “থ” নয়।" },
  { id: "tth-2", contrast: "t / th", a: "tree", b: "three", bnTip: "th: জিভের ডগা দুই পাটি দাঁতের মাঝে রেখে বাতাস। বাংলা “থ” নয়।" },
  { id: "zj-1", contrast: "z / j", a: "zest", b: "jest", bnTip: "z: মৌমাছির গুনগুনের মতো “জ়”। j: বাংলা “জ”-এর কাছাকাছি।" },
];

export const demoSoundPairs: SoundPair[] = [...baseSoundPairs, ...moreSoundPairs].map((pair, index) => ({
  ...pair,
  level: pair.level ?? (index < 20 ? "A2" : "B1"),
}));
