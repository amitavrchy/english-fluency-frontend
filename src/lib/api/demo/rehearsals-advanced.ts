import type { CefrLevel, Rehearsal } from "../types";
import { r } from "./rehearsals-more";

const at = (level: CefrLevel, rehearsal: Rehearsal): Rehearsal => ({ ...rehearsal, level });

/** Advanced practice calls: pressure, ambiguity and abstract questions. */
export const advancedRehearsals: Rehearsal[] = [
  at("C1", r("panel-interview", "job-interview", "Panel interview", "প্যানেল ইন্টারভিউ", ["Dr. Karim", "Panel chair"], 8, [
    ["t", "There are three of us today. Tell us why this role, and why now.", "আজ আমরা তিনজন। কেন এই পদ, আর কেন এখনই?"],
    ["y", "I'm drawn to this role because… and the timing is right because…", "I'm drawn to this role because…|The timing feels right because…|What excites me most is…", 50],
    ["t", "Describe a decision you made with incomplete information.", "অসম্পূর্ণ তথ্য নিয়ে নেওয়া একটা সিদ্ধান্তের কথা বলুন।"],
    ["y", "We had to decide… without full data, so I weighed… and set a checkpoint to review it.", "We had to decide… without full data.|I weighed the risks of…|I built in a checkpoint to…", 60],
    ["t", "What would your harshest critic say about you?", "আপনার সবচেয়ে কঠোর সমালোচক আপনার সম্পর্কে কী বলবেন?"],
    ["y", "They'd probably say I can be too… I've been working on it by…", "They'd probably say I can be…|To be fair, they'd have a point.|I've been addressing it by…", 45],
    ["t", "How would you handle a team member who consistently underperforms?", "কোনো সহকর্মী বারবার ভালো কাজ না করলে কী করবেন?"],
    ["y", "First I'd find out why, privately… then agree clear goals… and if nothing changes…", "First, I'd have a private conversation to understand…|Then we'd agree on…|If there's still no improvement…", 60],
    ["t", "Do you have any questions for the panel?", "প্যানেলের কাছে আপনার কোনো প্রশ্ন আছে?"],
    ["y", "Yes. What would success look like in the first six months?", "What would success look like…|How does the team measure…", 20],
  ])),
  at("C2", r("ielts-part3-tech", "ielts-speaking", "IELTS Part 3: technology and society", "আইইএলটিএস পার্ট ৩: প্রযুক্তি ও সমাজ", ["Examiner", "IELTS examiner"], 6, [
    ["t", "Some say technology has made us more isolated. To what extent do you agree?", "অনেকে বলেন প্রযুক্তি আমাদের আরও একা করেছে। আপনি কতটা একমত?"],
    ["y", "I'd partly agree. On the one hand… on the other… On balance…", "I'd agree up to a point.|On the one hand…|On balance, I'd argue…", 60],
    ["t", "Should governments regulate social media companies?", "সরকারের কি সোশ্যাল মিডিয়া কোম্পানিগুলো নিয়ন্ত্রণ করা উচিত?"],
    ["y", "To some extent, yes, particularly when it comes to… although there's a risk of…", "To some extent, particularly regarding…|That said, there's a risk that…|A middle ground might be…", 60],
    ["t", "How might artificial intelligence change the job market in your country?", "কৃত্রিম বুদ্ধিমত্তা আপনার দেশের চাকরির বাজার কীভাবে বদলাতে পারে?"],
    ["y", "It's likely to automate routine jobs such as… while creating demand for…", "It's likely to automate…|At the same time, it could create…|The key will be retraining…", 60],
    ["t", "Is it the responsibility of individuals or governments to adapt?", "মানিয়ে নেওয়ার দায় ব্যক্তির না সরকারের?"],
    ["y", "I'd say it's a shared responsibility. Governments should… whereas individuals…", "It's a shared responsibility.|Governments ought to…|Whereas individuals need to…", 50],
  ])),
  at("C1", r("board-update", "presentation", "Bad news to the board", "বোর্ডকে খারাপ খবর দেওয়া", ["Mr. Chowdhury", "Board chair"], 6, [
    ["t", "We understand the launch is delayed. What happened?", "শুনলাম লঞ্চ পিছিয়েছে। কী হয়েছে?"],
    ["y", "I'll be direct: we're six weeks behind because… I take responsibility for…", "I'll be direct.|We're… behind because…|I take responsibility for…", 50],
    ["t", "Why weren't we told earlier?", "আমাদের আগে জানানো হয়নি কেন?"],
    ["y", "That's a fair criticism. We hoped to recover the time, which in hindsight…", "That's a fair criticism.|In hindsight, we should have…|Going forward, we'll…", 40],
    ["t", "What's the financial impact?", "আর্থিক প্রভাব কত?"],
    ["y", "We estimate an extra… mainly from… We can offset part of it by…", "We estimate an additional…|Mainly due to…|We can offset part of this by…", 40],
    ["t", "How confident are you in the new date?", "নতুন তারিখ নিয়ে আপনি কতটা নিশ্চিত?"],
    ["y", "Reasonably confident, around eighty per cent, provided that…", "Reasonably confident, provided that…|The main risk is…|We'll report weekly on…", 35],
  ])),
  at("C1", r("contract-dispute", "client-call", "Contract dispute", "চুক্তি নিয়ে বিরোধ", ["Mr. Lindqvist", "Client director"], 6, [
    ["t", "Frankly, we're not paying the final invoice until the bugs are fixed.", "সোজা কথা, বাগ ঠিক না হলে শেষ বিলটা আমরা দেব না।"],
    ["y", "I hear you, and fixing them is our priority. Can we separate the issues?", "I hear your concern.|Fixing them is our top priority.|Could we separate…", 40],
    ["t", "These bugs were your responsibility.", "এই বাগগুলো আপনাদের দায়।"],
    ["y", "Some were, and we'll fix those at no cost. Others came from the change in scope…", "Some of them were, and we'll…|Others stem from…|Our contract specifies…", 50],
    ["t", "So what are you proposing?", "তাহলে আপনার প্রস্তাব কী?"],
    ["y", "We fix the critical bugs this week, you release 70% now and the rest on sign-off.", "Here's what I'd propose…|You release… now…|And the balance on…", 45],
  ])),
  at("C2", r("conference-qa", "presentation", "Hostile question at a conference", "সম্মেলনে বিরূপ প্রশ্ন", ["Prof. Adams", "Audience member"], 5, [
    ["t", "Your sample is tiny. Why should anyone take these findings seriously?", "আপনার নমুনা খুব ছোট। কেউ কেন এই ফলাফল গুরুত্বের সাথে নেবে?"],
    ["y", "That's a legitimate concern. The sample is small, which is why I present these as preliminary…", "That's a legitimate concern.|Which is precisely why…|What the data does show is…", 50],
    ["t", "Isn't that just a polite way of saying the study is inconclusive?", "এটা কি বলার ভদ্র উপায় যে গবেষণাটা অমীমাংসিত?"],
    ["y", "Not quite. It's inconclusive on X, but quite robust on Y, because…", "Not quite.|It's inconclusive regarding…, but…|The next phase will…", 45],
    ["t", "Thank you. I'll look forward to the follow-up.", "ধন্যবাদ। পরের ধাপের অপেক্ষায় থাকব।"],
    ["y", "Thank you; I'd welcome your input on the design.", "I'd welcome your input…|Perhaps we could talk afterwards.", 15],
  ])),
  at("C1", r("performance-review", "office", "Asking for a promotion", "প্রমোশন চাওয়া", ["Ms. Nadia", "Line manager"], 6, [
    ["t", "You asked for this meeting. What's on your mind?", "আপনি মিটিং চেয়েছিলেন। কী বলতে চান?"],
    ["y", "I'd like to talk about my progression. Over the past year I've…", "I'd like to discuss my progression.|Over the past year, I've…|I believe I'm ready for…", 50],
    ["t", "Promotions are frozen this year, I'm afraid.", "এ বছর প্রমোশন বন্ধ, দুঃখিত।"],
    ["y", "I understand. Could we agree on clear criteria so I'm first in line when…", "I understand the constraints.|Could we agree on…|In the meantime, could I take on…", 45],
    ["t", "What kind of responsibilities do you have in mind?", "কী ধরনের দায়িত্বের কথা ভাবছেন?"],
    ["y", "Leading the next client project, and mentoring the two new hires.", "I'd like to lead…|And mentor…|That would show…", 35],
  ])),
  at("B2", r("embassy-followup", "visa-interview", "Student visa: tough follow-ups", "স্টুডেন্ট ভিসা: কঠিন প্রশ্ন", ["Officer Brown", "Visa officer"], 5, [
    ["t", "Why this university and not one in Bangladesh?", "দেশের কোনো বিশ্ববিদ্যালয় না, এটা কেন?"],
    ["y", "This programme specialises in… which isn't offered at home, and Professor… works on…", "This programme specialises in…|It isn't offered in Bangladesh.|I'd like to work with…", 45],
    ["t", "How will you pay for it?", "খরচ কীভাবে চালাবেন?"],
    ["y", "I have a partial scholarship, and my father is sponsoring the rest; the bank statements show…", "I've been awarded…|My father is sponsoring…|The statements show…", 40],
    ["t", "What will you do after you graduate?", "পাশ করার পর কী করবেন?"],
    ["y", "I plan to return and join… where the skills are in demand because…", "I plan to return and…|There's growing demand for…|I already have an offer from…", 40],
  ])),
  at("C2", r("mediation", "office", "Mediating a team conflict", "টিমের বিরোধ মেটানো", ["Rafi and Tina", "Two team members"], 6, [
    ["t", "(Rafi) She keeps changing the designs at the last minute!", "(রাফি) ও শেষ মুহূর্তে বারবার ডিজাইন বদলায়!"],
    ["y", "Let's slow down. Rafi, what's the impact on your work when that happens?", "Let's slow down for a moment.|Rafi, what's the impact…|Tina, I'll come to you next.", 35],
    ["t", "(Tina) Because the client keeps changing their mind, not me.", "(টিনা) কারণ ক্লায়েন্টই বারবার মত বদলায়, আমি না।"],
    ["y", "So the root cause sits with the client's feedback loop. Is that fair to say?", "So it sounds like the root cause is…|Is that a fair summary?|Neither of you is…", 40],
    ["t", "(Both) I suppose so.", "(দুজনে) সম্ভবত তাই।"],
    ["y", "Then let's agree on a design freeze date and one person who signs off changes.", "Then let's agree on…|One person will…|Shall we try it for two sprints?", 40],
  ])),
];
