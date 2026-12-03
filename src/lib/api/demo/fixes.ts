import type { BanglishFix, CefrLevel } from "../types";
import { advancedFixes } from "./fixes-advanced";
import { extraFixes } from "./fixes-extra";
import { moreFixes } from "./fixes-more";

const baseFixes: BanglishFix[] = [
  { id: "f-myself", wrong: "Myself Rahim.", right: "I'm Rahim.", bnWhy: "“Myself” একা বাক্য শুরু করতে পারে না। নিজের নাম বলতে “I'm” বা “My name is” বলুন।", category: "introductions" },
  { id: "f-goodname", wrong: "What is your good name?", right: "What's your name?", bnWhy: "“ভালো নাম” বাংলা থেকে আসা। ইংরেজিতে “good name” বলে কিছু নেই।", category: "introductions" },
  { id: "f-passout", wrong: "I passed out from Dhaka University.", right: "I graduated from Dhaka University.", bnWhy: "“Pass out” মানে অজ্ঞান হয়ে যাওয়া! পাস করা মানে “graduate”।", category: "introductions" },
  { id: "f-having", wrong: "I am having two brothers.", right: "I have two brothers.", bnWhy: "মালিকানা বা সম্পর্ক বোঝাতে “have” সাধারণত -ing নেয় না।", category: "grammar" },
  { id: "f-agree", wrong: "I am agree.", right: "I agree.", bnWhy: "“Agree” নিজেই ক্রিয়া, তাই “am” লাগে না।", category: "grammar" },
  { id: "f-where", wrong: "Where you are going?", right: "Where are you going?", bnWhy: "প্রশ্নে “are” আগে আসে, তারপর “you”।", category: "grammar" },
  { id: "f-discuss", wrong: "Let's discuss about the project.", right: "Let's discuss the project.", bnWhy: "“Discuss” এর পরে “about” লাগে না। “Talk about” বললে লাগে।", category: "grammar" },
  { id: "f-revert", wrong: "Please revert back soon.", right: "Please reply soon.", bnWhy: "“Revert” মানে আগের অবস্থায় ফেরা। উত্তর চাইলে “reply” বা “get back to me”।", category: "office" },
  { id: "f-needful", wrong: "Kindly do the needful.", right: "Could you please take care of this?", bnWhy: "পুরনো অফিসের ভাষা। বিদেশি ক্লায়েন্ট বুঝবে না কী করতে হবে। কাজটা স্পষ্ট করে বলুন।", category: "office" },
  { id: "f-prepone", wrong: "Can we prepone the meeting?", right: "Can we bring the meeting forward?", bnWhy: "“Prepone” উপমহাদেশের বাইরে চলে না।", category: "office" },
  { id: "f-centpercent", wrong: "I am cent percent sure.", right: "I'm a hundred percent sure.", bnWhy: "“Cent percent” আমাদের দিকের ইংরেজি। “A hundred percent” বলুন।", category: "office" },
  { id: "f-cousin", wrong: "He is my cousin brother.", right: "He is my cousin.", bnWhy: "ইংরেজিতে “cousin” ছেলে-মেয়ে দুই অর্থেই চলে।", category: "daily" },
  { id: "f-openlight", wrong: "Please open the light.", right: "Please turn on the light.", bnWhy: "“বাতি খোলা” বাংলা থেকে। লাইট ও ফ্যানের জন্য “turn on / turn off”।", category: "daily" },
  { id: "f-todaymorning", wrong: "I called him today morning.", right: "I called him this morning.", bnWhy: "“আজ সকালে” = “this morning”, “আজ রাতে” = “tonight”।", category: "daily" },
  { id: "f-giveexam", wrong: "I will give my exam tomorrow.", right: "I will take my exam tomorrow.", bnWhy: "পরীক্ষা “দেওয়া” হয় না, “take” বা “sit” করা হয়।", category: "daily" },
  { id: "f-mentionnot", wrong: "Mention not.", right: "You're welcome.", bnWhy: "ধন্যবাদের উত্তরে “You're welcome” বা “No problem” বলুন।", category: "daily" },
];

const fixLevel: Record<BanglishFix["category"], CefrLevel> = { introductions: "A2", daily: "A2", grammar: "B1", office: "B2" };

export const demoFixes: BanglishFix[] = [...baseFixes, ...moreFixes, ...advancedFixes, ...extraFixes].map((fix) => ({
  ...fix,
  level: fix.level ?? fixLevel[fix.category],
}));
