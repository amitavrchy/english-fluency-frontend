import type { CefrLevel, GrammarTopicSummary, ShadowingSentence, SoundPair, SpeakingPrompt } from "../types";

type ShadowRow = [text: string, bn: string, level: CefrLevel, topic: string];

const shadowRows: ShadowRow[] = [
  // Interview
  ["I'm a quick learner, and I enjoy working with people.", "আমি দ্রুত শিখি, আর মানুষের সাথে কাজ করতে ভালোবাসি।", "B1", "Interview"],
  ["In my last role, I managed a team of five.", "আগের চাকরিতে পাঁচজনের একটা দল সামলাতাম।", "B1", "Interview"],
  ["I'm looking for a role where I can keep growing.", "এমন একটা পদ খুঁজছি যেখানে বাড়তে থাকতে পারব।", "B1", "Interview"],
  ["That's a good question. Let me think for a second.", "ভালো প্রশ্ন। এক সেকেন্ড ভেবে নিই।", "A2", "Interview"],
  ["I'd describe myself as calm, organised and reliable.", "নিজেকে বলব শান্ত, গোছানো আর নির্ভরযোগ্য।", "B1", "Interview"],
  ["Thank you for the opportunity. I look forward to hearing from you.", "সুযোগের জন্য ধন্যবাদ। আপনাদের খবরের অপেক্ষায় থাকব।", "B1", "Interview"],
  // Client and office
  ["Just to confirm, the deadline is next Friday?", "নিশ্চিত হয়ে নিই, ডেডলাইন আগামী শুক্রবার তো?", "B1", "Client call"],
  ["I'll send you a quick update by the end of the day.", "দিনের শেষে একটা ছোট আপডেট পাঠাব।", "B1", "Client call"],
  ["Could you share a few examples of designs you like?", "আপনার পছন্দের কয়েকটা ডিজাইনের নমুনা দেবেন?", "B1", "Client call"],
  ["Sorry, you're breaking up. Could you say that again?", "দুঃখিত, আওয়াজ কেটে যাচ্ছে। আবার বলবেন?", "A2", "Client call"],
  ["Can we push the meeting to three o'clock?", "মিটিংটা তিনটায় সরানো যায়?", "A2", "Office"],
  ["I've attached the report. Let me know if anything's missing.", "রিপোর্ট সংযুক্ত করেছি। কিছু বাদ পড়লে জানাবেন।", "B1", "Office"],
  ["I'm working from home today, but I'm online all day.", "আজ বাসা থেকে কাজ করছি, তবে সারাদিন অনলাইনে আছি।", "B1", "Office"],
  // Call centre
  ["Thank you for calling. How may I help you today?", "ফোন করার জন্য ধন্যবাদ। আজ কীভাবে সাহায্য করতে পারি?", "A2", "Call centre"],
  ["I completely understand. Let me fix this for you.", "পুরোপুরি বুঝতে পারছি। আমি ঠিক করে দিচ্ছি।", "B1", "Call centre"],
  ["May I place you on hold for just a moment?", "এক মুহূর্ত লাইনে রাখতে পারি?", "B1", "Call centre"],
  ["Is there anything else I can help you with?", "আর কোনো বিষয়ে সাহায্য করতে পারি?", "A2", "Call centre"],
  // Presentation and IELTS
  ["Today, I'd like to talk about three main points.", "আজ তিনটা মূল বিষয় নিয়ে বলতে চাই।", "B1", "Presentation"],
  ["As you can see from this chart, sales doubled.", "এই চার্টে দেখছেন, বিক্রি দ্বিগুণ হয়েছে।", "B1", "Presentation"],
  ["To sum up, we need more time and a bigger team.", "সংক্ষেপে, আমাদের আরও সময় আর বড় দল দরকার।", "B1", "Presentation"],
  ["Personally, I think it depends on the situation.", "ব্যক্তিগতভাবে মনে করি, এটা পরিস্থিতির ওপর নির্ভর করে।", "B1", "IELTS"],
  ["When I was a child, I used to spend summers in my village.", "ছোটবেলায় গ্রীষ্মের ছুটি গ্রামে কাটাতাম।", "B1", "IELTS"],
  ["One reason is cost; another is convenience.", "একটা কারণ খরচ, আরেকটা সুবিধা।", "B2", "IELTS"],
  // Travel, health and daily life
  ["Could I have a window seat, please?", "জানালার পাশের সিট দেবেন?", "A2", "Travel"],
  ["Excuse me, does this bus go to the city centre?", "মাফ করবেন, এই বাস কি শহরের কেন্দ্রে যায়?", "A2", "Travel"],
  ["My luggage didn't arrive. Where should I report it?", "আমার ব্যাগ আসেনি। কোথায় জানাব?", "B1", "Travel"],
  ["I've had a sore throat since Monday.", "সোমবার থেকে গলাব্যথা।", "B1", "Health"],
  ["How many times a day should I take this?", "দিনে কয়বার খেতে হবে?", "A2", "Health"],
  ["I'd like to make an appointment for tomorrow morning.", "কাল সকালের জন্য একটা সময় নিতে চাই।", "A2", "Health"],
  ["Nice to meet you. I've just moved in next door.", "পরিচিত হয়ে ভালো লাগল। পাশের বাসায় নতুন এসেছি।", "A2", "Neighbours"],
  ["Would you like to come over for tea this weekend?", "এই সপ্তাহান্তে চা খেতে আসবেন?", "B1", "Neighbours"],
  ["Could you keep it down a little after ten, please?", "দশটার পর একটু আস্তে করলে ভালো হয়।", "B1", "Neighbours"],
  ["Can I pay by card, or is it cash only?", "কার্ডে দেওয়া যাবে, নাকি শুধু নগদ?", "A2", "Everyday"],
  ["Do you have this in a smaller size?", "এটা কি ছোট মাপে আছে?", "A2", "Everyday"],
];

export const moreShadowing: ShadowingSentence[] = shadowRows.map(([text, bnTranslation, level, topic], i) => ({
  id: `sm${i + 1}`,
  text,
  bnTranslation,
  ipa: null,
  audioUrl: "",
  durationMs: 2600 + text.length * 25,
  level,
  topic,
}));

type PromptRow = [prompt: string, bn: string, topic: string, level: CefrLevel, prep: number, speak: number, phrases: string];

const promptRows: PromptRow[] = [
  ["Tell me about yourself in one minute.", "এক মিনিটে নিজের সম্পর্কে বলুন।", "Interview", "A2", 15, 60, "I'm… and I'm from…|Right now I…|In the future, I'd like to…"],
  ["Describe a challenge you faced at work or university.", "কাজে বা পড়াশোনায় একটা চ্যালেঞ্জের কথা বলুন।", "Interview", "B1", 20, 60, "One challenge I faced was…|What I did was…|In the end…"],
  ["Why should we hire you?", "আপনাকে কেন নেব?", "Interview", "B1", 15, 45, "I'd be a good fit because…|For example…|I'm also…"],
  ["What's one weakness, and what are you doing about it?", "একটা দুর্বলতা কী, আর সেটা নিয়ে কী করছেন?", "Interview", "B1", 15, 45, "One thing I'm working on is…|So I've started…"],
  ["Explain your project to a client who isn't technical.", "অপ্রযুক্তিগত একজন ক্লায়েন্টকে প্রজেক্ট বুঝিয়ে বলুন।", "Client call", "B2", 20, 60, "In simple terms…|It helps you…|For example…"],
  ["A client says your price is too high. Respond.", "ক্লায়েন্ট বলছে দাম বেশি। উত্তর দিন।", "Client call", "B2", 15, 40, "I understand…|The price includes…|What I could do is…"],
  ["Tell the visa officer why you chose this course.", "ভিসা অফিসারকে বলুন কেন এই কোর্স বেছে নিলেন।", "Visa", "B1", 15, 45, "I chose this course because…|It will help me…|After I finish…"],
  ["Explain your plans after you graduate.", "পাস করার পর পরিকল্পনা বলুন।", "Visa", "B1", 15, 40, "After graduating, I plan to…|I'd like to…"],
  ["Calm down an angry customer whose order is late.", "দেরি হওয়া অর্ডার নিয়ে রাগী গ্রাহককে শান্ত করুন।", "Call centre", "B1", 15, 45, "I'm so sorry…|Let me check…|What I can do is…"],
  ["Explain a phone plan to a customer in simple words.", "সহজ ভাষায় গ্রাহককে একটা ফোন প্যাকেজ বুঝিয়ে বলুন।", "Call centre", "B1", 20, 45, "With this plan, you get…|It costs…|It's best for…"],
  ["Open a presentation about your company's year.", "কোম্পানির বছর নিয়ে একটা প্রেজেন্টেশন শুরু করুন।", "Presentation", "B1", 30, 60, "Good morning, everyone.|Today I'll cover…|First…"],
  ["Present one chart: what it shows and why it matters.", "একটা চার্ট: কী দেখাচ্ছে আর কেন জরুরি।", "Presentation", "B2", 30, 60, "This chart shows…|As you can see…|This matters because…"],
  ["Describe a person who has influenced you.", "এমন একজন মানুষের কথা বলুন যিনি আপনাকে প্রভাবিত করেছেন।", "IELTS Part 2", "B1", 60, 120, "The person I'd like to talk about is…|I first met…|What I admire is…"],
  ["Describe a festival you enjoy.", "আপনার প্রিয় একটা উৎসবের কথা বলুন।", "IELTS Part 2", "B1", 60, 120, "The festival I'd like to describe is…|People usually…|What I love is…"],
  ["Describe a time you helped someone.", "কাউকে সাহায্য করার একটা ঘটনা বলুন।", "IELTS Part 2", "B1", 60, 120, "It happened when…|I decided to…|I felt…"],
  ["Describe a book or film that changed how you think.", "এমন একটা বই বা সিনেমার কথা বলুন যা আপনার ভাবনা বদলেছে।", "IELTS Part 2", "B2", 60, 120, "I'd like to talk about…|It's about…|It made me realise…"],
  ["Is it better to live in a city or a village? Why?", "শহরে থাকা ভালো না গ্রামে? কেন?", "IELTS Part 3", "B2", 15, 60, "I'd say…|On the one hand…|On the other hand…"],
  ["Should university education be free?", "বিশ্ববিদ্যালয়ের পড়াশোনা কি বিনামূল্যে হওয়া উচিত?", "IELTS Part 3", "B2", 15, 60, "In my opinion…|The main reason is…|However…"],
  ["Explain your symptoms to a doctor.", "ডাক্তারকে উপসর্গগুলো বলুন।", "Health", "A2", 15, 40, "I've had… for…|It gets worse when…|I've taken…"],
  ["Introduce yourself to a new neighbour.", "নতুন প্রতিবেশীর কাছে নিজের পরিচয় দিন।", "Neighbours", "A2", 10, 30, "Hi, I'm…|I've just moved into…|If you need anything…"],
  ["Tell a friend about Pohela Boishakh.", "এক বন্ধুকে পহেলা বৈশাখের কথা বলুন।", "Culture", "B1", 20, 60, "It's our new year…|People wear…|My favourite part is…"],
  ["Describe your daily commute.", "প্রতিদিনের যাতায়াতের বর্ণনা দিন।", "Everyday", "A2", 15, 45, "Every morning, I…|It takes…|The worst part is…"],
  ["Complain politely about a wrong order at a restaurant.", "রেস্টুরেন্টে ভুল অর্ডার নিয়ে ভদ্রভাবে অভিযোগ করুন।", "Everyday", "B1", 10, 30, "Excuse me…|I ordered…, but…|Could you…?"],
  ["Leave a voicemail asking to reschedule an appointment.", "সময় বদলানোর জন্য একটা ভয়েসমেইল রেখে দিন।", "Office", "B1", 15, 30, "Hi, this is…|I'm calling about…|Could we move it to…?"],
  ["Give a short update in a team meeting.", "টিম মিটিংয়ে একটা ছোট আপডেট দিন।", "Office", "A2", 15, 40, "Yesterday I…|Today I'm…|I need help with…"],
  ["Ask your manager for a day off.", "ম্যানেজারের কাছে একদিনের ছুটি চান।", "Office", "B1", 10, 30, "Would it be possible…|I need to…|I'll make sure…"],
];

export const morePrompts: SpeakingPrompt[] = promptRows.map(([prompt, bnPrompt, topic, level, prepSeconds, speakSeconds, phrases], i) => ({
  id: `prm${i + 1}`,
  prompt,
  bnPrompt,
  topic,
  level,
  prepSeconds,
  speakSeconds,
  usefulPhrases: phrases.split("|").map((en) => ({ en })),
}));

type GrammarRow = [slug: string, title: string, bnTitle: string, level: CefrLevel];

const grammarRows: GrammarRow[] = [
  ["be-verb", "I am, you are, he is", "am, is, are কখন", "A1"],
  ["plurals-uncountable", "Information, advice, furniture", "যেসব শব্দ গোনা যায় না", "A2"],
  ["do-does-questions", "Do you…? Does she…?", "do/does দিয়ে প্রশ্ন", "A1"],
  ["past-simple", "I went, I saw, I did", "সাধারণ অতীত", "A2"],
  ["past-continuous", "I was working when…", "চলমান অতীত", "B1"],
  ["future-will-going-to", "I'll vs I'm going to", "ভবিষ্যৎ: will না going to", "A2"],
  ["present-perfect-since-for", "Since vs for", "since আর for", "B1"],
  ["modals-ability", "Can, could, be able to", "পারা বোঝানো", "A2"],
  ["modals-advice", "Should, ought to, had better", "পরামর্শ দেওয়া", "B1"],
  ["comparatives", "Bigger, more expensive, better", "তুলনা করা", "A2"],
  ["superlatives", "The biggest, the best", "সবচেয়ে বোঝানো", "A2"],
  ["prepositions-place", "In, on, at for places", "জায়গার প্রিপোজিশন", "A2"],
  ["gerund-infinitive", "I enjoy reading / I want to read", "-ing না to", "B1"],
  ["passive-voice", "It was built in 1971", "কর্মবাচ্য", "B1"],
  ["relative-clauses", "The man who called…", "who, which, that", "B1"],
  ["linking-words", "However, although, because", "বাক্য জোড়ার শব্দ", "B1"],
  ["question-tags", "It's cold, isn't it?", "প্রশ্নের লেজ", "B2"],
  ["indirect-questions", "Could you tell me where…?", "ভদ্রভাবে প্রশ্ন", "B2"],
  ["used-to", "I used to live in Khulna", "আগে করতাম", "B1"],
  ["phrasal-verbs-work", "Follow up, set up, carry on", "অফিসের ফ্রেজাল ভার্ব", "B2"],
  ["second-conditional", "If I had more time, I would…", "কাল্পনিক শর্ত", "B2"],
  ["third-conditional", "If I had known, I would have…", "অতীতের আফসোস", "C1"],
];

export const moreGrammar: GrammarTopicSummary[] = grammarRows.map(([slug, title, bnTitle, level], i) => ({
  id: `gm${i + 1}`,
  slug,
  title,
  bnTitle,
  level,
}));

const tips = {
  vw: "v: ওপরের দাঁত নিচের ঠোঁটে। w: দুই ঠোঁট গোল করে “উ”-এর মতো।",
  ssh: "s: হাসির মতো জিভ সামনে, “স”। sh: ঠোঁট একটু সামনে ঠেলে “শ”।",
  pf: "f বাংলা “ফ” নয়: ওপরের দাঁত নিচের ঠোঁটে রেখে বাতাস ছাড়ুন।",
  tth: "th: জিভের ডগা দুই পাটি দাঁতের মাঝে রেখে বাতাস। বাংলা “থ” নয়।",
  dth: "voiced th (this, they): জিভ দাঁতের মাঝে, গলায় কম্পন। বাংলা “দ” নয়।",
  zj: "z: মৌমাছির গুনগুনের মতো “জ়”। j: বাংলা “জ”-এর কাছাকাছি।",
  bv: "b: দুই ঠোঁট বন্ধ করে খুলুন। v: ঠোঁট বন্ধ হয় না, দাঁত ঠোঁট ছোঁয়।",
  ie: "ee (sheep): লম্বা, ঠোঁট হাসির মতো ছড়ানো। i (ship): ছোট, ঢিলা।",
  ae: "a (bad): মুখ বেশি খোলা, “অ্যা”। e (bed): মুখ কম খোলা, “এ”।",
  lr: "l: জিভের ডগা ওপরের দাঁতের পেছনে ছুঁয়ে। r: জিভ কোথাও ছোঁয় না, পেছনে গুটানো।",
  uu: "oo (pool): লম্বা, ঠোঁট গোল। u (pull): ছোট, ঢিলা ঠোঁট।",
  ao: "o (cot): মুখ গোল করে খোলা। u (cut): মুখ আধখোলা, ঢিলা “আ”।",
  ar: "ar (heart): লম্বা “আ”, ব্রিটিশে r উচ্চারিত হয় না। a (hat): ছোট “অ্যা”।",
  ng: "ng (sing): জিভের পেছন তালুতে, “ঙ”; শেষে g শোনাবেন না। n (sin): জিভের ডগা দাঁতের পেছনে।",
  ch: "ch (chip): “চ” কিন্তু বাতাসসহ। sh (ship): টানা “শ”, থামে না।",
  final: "শব্দের শেষ ব্যঞ্জন স্পষ্ট বলুন: bag আর back আলাদা। বাংলায় শেষ ধ্বনি প্রায়ই গিলে ফেলি।",
  eei: "e (pen): ছোট “এ”। ai (pain): “এই”, শেষে জিভ ওপরে ওঠে।",
  oou: "o (cost): ছোট গোল “অ”। ou (coast): “ওউ”, ঠোঁট গোল হতে হতে শেষ হয়।",
  erar: "er (fur, bird): ঠোঁট ঢিলা, মাঝের “আ-অ”। ar (far): মুখ বড় করে খোলা লম্বা “আ”।",
  sz: "শেষের s (price): শুধু বাতাস। z (prize): গলায় কম্পন, “জ়”।",
  jy: "j (jet): “জ”। y (yet): “ইয়”, জিভ কোথাও ঠেকে না।",
  h: "h: হালকা বাতাস ছাড়ুন (heat)। h না থাকলে সরাসরি স্বর (eat)। বাড়তি h বা h বাদ দেওয়া, দুটোই ভুল।",
  pb: "p: ঠোঁট খুলে বাতাসের ঝাপটা, গলা চুপ। b: গলায় কম্পন, বাতাস কম।",
  kg: "k: বাতাসের ঝাপটা, গলা চুপ। g: গলায় কম্পন।",
  tdd: "t, d: জিভের ডগা দাঁতের পেছনের মাড়িতে, বাংলা “ট/ড”-এর মতো উল্টে নয়।",
  chj: "ch (cheap): বাতাসসহ “চ”, গলা চুপ। j (jeep): গলায় কম্পন, “জ”।",
  fv: "f: বাতাস, গলা চুপ। v: একই ঠোঁট-দাঁত, কিন্তু গলায় কম্পন।",
};

type PairRow = [contrast: string, a: string, b: string, tip: keyof typeof tips];

const pairRows: PairRow[] = [
  ["v / w", "vary", "wary", "vw"], ["v / w", "veil", "whale", "vw"], ["v / w", "vile", "while", "vw"],
  ["s / sh", "sort", "short", "ssh"], ["s / sh", "sign", "shine", "ssh"], ["s / sh", "save", "shave", "ssh"],
  ["p / f", "pine", "fine", "pf"], ["p / f", "past", "fast", "pf"], ["p / f", "copy", "coffee", "pf"],
  ["t / th", "tank", "thank", "tth"], ["t / th", "tie", "thigh", "tth"], ["t / th", "true", "through", "tth"],
  ["d / th", "day", "they", "dth"], ["d / th", "den", "then", "dth"], ["d / th", "dare", "there", "dth"],
  ["z / j", "zinc", "jinx", "zj"],
  ["b / v", "berry", "very", "bv"], ["b / v", "ban", "van", "bv"], ["b / v", "best", "vest", "bv"],
  ["ee / i", "sheep", "ship", "ie"], ["ee / i", "leave", "live", "ie"], ["ee / i", "seat", "sit", "ie"],
  ["a / e", "bad", "bed", "ae"], ["a / e", "man", "men", "ae"], ["a / e", "sat", "set", "ae"],
  ["l / r", "light", "right", "lr"], ["l / r", "collect", "correct", "lr"],
  ["l / r", "glass", "grass", "lr"], ["l / r", "fly", "fry", "lr"],
  ["oo / u", "pool", "pull", "uu"], ["oo / u", "fool", "full", "uu"], ["oo / u", "Luke", "look", "uu"],
  ["o / u", "cot", "cut", "ao"], ["o / u", "shot", "shut", "ao"], ["o / u", "lock", "luck", "ao"],
  ["ar / a", "heart", "hat", "ar"], ["ar / a", "cart", "cat", "ar"], ["ar / a", "march", "match", "ar"],
  ["ng / n", "sing", "sin", "ng"], ["ng / n", "thing", "thin", "ng"], ["ng / n", "rang", "ran", "ng"],
  ["ch / sh", "chip", "ship", "ch"], ["ch / sh", "cheap", "sheep", "ch"], ["ch / sh", "watch", "wash", "ch"],
  ["final g / k", "bag", "back", "final"], ["final d / t", "bed", "bet", "final"], ["final v / f", "leave", "leaf", "final"],
  ["v / w", "vest", "west", "vw"], ["s / sh", "sell", "shell", "ssh"], ["ee / i", "feel", "fill", "ie"],
  ["e / ai", "pen", "pain", "eei"], ["e / ai", "wet", "wait", "eei"], ["e / ai", "sell", "sail", "eei"],
  ["o / ou", "cost", "coast", "oou"], ["o / ou", "not", "note", "oou"], ["o / ou", "rod", "road", "oou"],
  ["er / ar", "fur", "far", "erar"], ["er / ar", "heard", "hard", "erar"], ["er / ar", "firm", "farm", "erar"],
  ["s / z", "price", "prize", "sz"], ["s / z", "bus", "buzz", "sz"], ["s / z", "place", "plays", "sz"],
  ["j / y", "jet", "yet", "jy"], ["j / y", "jam", "yam", "jy"], ["j / y", "joke", "yolk", "jy"],
  ["h / no h", "heat", "eat", "h"], ["h / no h", "hair", "air", "h"], ["h / no h", "hold", "old", "h"],
  ["p / b", "pack", "back", "pb"], ["p / b", "pin", "bin", "pb"], ["p / b", "cap", "cab", "pb"],
  ["k / g", "coat", "goat", "kg"], ["k / g", "cold", "gold", "kg"], ["k / g", "back", "bag", "kg"],
  ["t / d", "try", "dry", "tdd"], ["t / d", "town", "down", "tdd"], ["t / d", "write", "ride", "tdd"],
  ["ch / j", "cheap", "jeep", "chj"], ["ch / j", "choke", "joke", "chj"], ["ch / j", "rich", "ridge", "chj"],
  ["f / v", "fan", "van", "fv"], ["f / v", "fine", "vine", "fv"], ["f / v", "safe", "save", "fv"],
];

export const moreSoundPairs: SoundPair[] = pairRows.map(([contrast, a, b, tip], i) => ({ id: `sp${i + 1}`, contrast, a, b, bnTip: tips[tip] }));
