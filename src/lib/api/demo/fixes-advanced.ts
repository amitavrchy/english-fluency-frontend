import type { BanglishFix, CefrLevel } from "../types";

type Row = [id: string, level: CefrLevel, wrong: string, right: string, bnWhy: string, category: BanglishFix["category"]];

/** Errors that survive into upper-intermediate and advanced English. */
const rows: Row[] = [
  // B2: collocation and word choice
  ["fa-do-mistake", "B2", "I did a mistake in the report.", "I made a mistake in the report.", "Mistake-এর সাথে “make” বসে, “do” নয়। এমন জোড়াকে collocation বলে।", "grammar"],
  ["fa-take-decision", "B2", "We will take a decision tomorrow.", "We'll make a decision tomorrow.", "ব্রিটিশে “take a decision” চলে, তবে আন্তর্জাতিকভাবে “make a decision” বেশি স্বাভাবিক।", "office"],
  ["fa-discuss-about", "B2", "Let's discuss about the budget.", "Let's discuss the budget.", "“Discuss” নিজেই “নিয়ে আলোচনা”; পরে “about” লাগে না।", "office"],
  ["fa-return-back", "B2", "I will return back the file.", "I'll return the file.", "“Return” মানেই ফেরত; “back” বাড়তি।", "grammar"],
  ["fa-cope-up", "B2", "I can cope up with pressure.", "I can cope with pressure.", "সঠিক রূপ “cope with”; “cope up” ভুল।", "office"],
  ["fa-revert", "B2", "Please revert at the earliest.", "Please reply as soon as you can.", "“Revert” মানে আগের অবস্থায় ফেরা; উত্তর দেওয়া নয়। এটা দক্ষিণ এশীয় অফিস-ইংরেজির ভুল।", "office"],
  ["fa-prepone", "B2", "Can we prepone the meeting?", "Can we bring the meeting forward?", "“Prepone” আন্তর্জাতিক ইংরেজিতে চলে না; “bring forward” বলুন।", "office"],
  ["fa-kindly-do", "B2", "Kindly do the needful.", "Could you please take care of this?", "“Do the needful” পুরোনো আর অস্পষ্ট; কী করতে হবে স্পষ্ট বলুন।", "office"],
  ["fa-good-name", "B2", "What is your good name?", "May I have your name?", "“Good name” বাংলা “শুভ নাম”-এর আক্ষরিক অনুবাদ।", "introductions"],
  ["fa-out-of-station", "B2", "He is out of station.", "He's away / He's travelling.", "“Out of station” পুরোনো উপমহাদেশীয় প্রয়োগ।", "office"],
  ["fa-passed-out", "B2", "I passed out from DU in 2020.", "I graduated from DU in 2020.", "“Pass out” মানে অজ্ঞান হওয়া!", "introductions"],
  ["fa-since-years", "B2", "I am working here since three years.", "I've been working here for three years.", "সময়ের দৈর্ঘ্যে “for”, শুরুর বিন্দুতে “since”; আর চলমান সময়ের জন্য present perfect continuous।", "grammar"],
  ["fa-informations", "B2", "Please send the informations.", "Please send the information.", "Information, advice, equipment, feedback অগণনযোগ্য; বহুবচনে “s” হয় না।", "grammar"],
  ["fa-staffs", "B2", "All the staffs are present.", "All the staff are present.", "“Staff” নিজেই দলবাচক; “staffs” বলা হয় না।", "office"],
  ["fa-suggest-to", "B2", "He suggested me to apply.", "He suggested that I apply.", "“Suggest” এর পরে সরাসরি ব্যক্তি + to-infinitive বসে না।", "grammar"],
  ["fa-explain-me", "B2", "Can you explain me the process?", "Can you explain the process to me?", "Explain something to someone।", "grammar"],
  ["fa-convince-persuade", "B2", "I convinced him to buy it.", "I persuaded him to buy it.", "কাজ করাতে “persuade to”; বিশ্বাস করাতে “convince that”। কথ্যে convince চললেও লিখিতে পার্থক্য রাখুন।", "grammar"],
  // C1: register, hedging, nuance
  ["fa-very-unique", "C1", "This is a very unique idea.", "This is a unique idea.", "“Unique” মানেই একমাত্র; তুলনা বা “very” বসে না। বলতে পারেন “truly unique”।", "grammar"],
  ["fa-reason-because", "C1", "The reason is because the server crashed.", "The reason is that the server crashed.", "“Reason” আর “because” একই কথা দুবার বলে।", "grammar"],
  ["fa-less-fewer", "C1", "We had less complaints this month.", "We had fewer complaints this month.", "গোনা যায় এমন জিনিসে “fewer”, গোনা যায় না এমনে “less”।", "grammar"],
  ["fa-affect-effect", "C1", "The new policy will effect everyone.", "The new policy will affect everyone.", "Affect = ক্রিয়া (প্রভাবিত করা), effect = বিশেষ্য (প্রভাব)।", "grammar"],
  ["fa-comprise-of", "C1", "The team is comprised of five people.", "The team comprises five people.", "“Comprise” এর পরে “of” লাগে না; চাইলে “consists of”।", "grammar"],
  ["fa-irregardless", "C1", "Irregardless of the cost, we'll go ahead.", "Regardless of the cost, we'll go ahead.", "“Irregardless” মানক ইংরেজি নয়।", "grammar"],
  ["fa-literally", "C1", "I literally died laughing.", "I nearly died laughing.", "“Literally” মানে আক্ষরিকভাবে; আনুষ্ঠানিক লেখায় অতিরঞ্জনে ব্যবহার করবেন না।", "daily"],
  ["fa-overconfident-claim", "C1", "This proves that social media causes depression.", "This suggests a link between social media use and depression.", "Academic লেখায় দাবি নরম করুন: suggests, indicates, is associated with।", "grammar"],
  ["fa-myself-object", "C1", "Please contact myself for details.", "Please contact me for details.", "“Myself” শুধু নিজের ওপর ফেরত আসা ক্রিয়ায়; ভদ্রতা দেখাতে “me”-এর বদলে নয়।", "office"],
  ["fa-whom", "C1", "Who did you speak to?", "Whom did you speak to? / Who did you speak to?", "কথ্যে “who” চলে; খুব আনুষ্ঠানিক লেখায় কর্মে “whom”।", "grammar"],
  ["fa-dangling", "C1", "Walking into the office, the printer was broken.", "When I walked into the office, the printer was broken.", "বাক্যের শুরুর অংশের কর্তা আর মূল কর্তা মিলতে হবে; নইলে মনে হয় প্রিন্টার হাঁটছিল।", "grammar"],
  ["fa-would-of", "C1", "I would of called you.", "I would have called you.", "উচ্চারণে “would've” শোনায়, কিন্তু লিখতে হয় “would have”।", "grammar"],
  ["fa-hope-will", "C1", "I hope you will be fine.", "I hope you're well.", "ইমেইলে স্বাভাবিক শুভেচ্ছা: “I hope you're well.”", "office"],
  ["fa-respected-sir", "C1", "Respected Sir, I want to inform you that…", "Dear Mr Rahman, I'm writing to let you know that…", "“Respected Sir” আন্তর্জাতিক ইমেইলে সেকেলে; নাম দিয়ে “Dear” লিখুন।", "office"],
  ["fa-pfa", "C1", "PFA the report.", "Please find the report attached.", "সংক্ষেপ “PFA” অনানুষ্ঠানিক ও অস্পষ্ট।", "office"],
  ["fa-same", "C1", "I have received the file and will review the same.", "I've received the file and will review it.", "“The same” দিয়ে আগের জিনিস বোঝানো পুরোনো আইনি ঢং; “it” বলুন।", "office"],
  ["fa-itself", "C1", "Do it today itself.", "Please do it today.", "“Today itself” বাংলা “আজকেই”-এর আক্ষরিক অনুবাদ। জোর দিতে “by the end of today”।", "office"],
  ["fa-doubt-question", "C1", "I have a doubt about the invoice.", "I have a question about the invoice.", "“Doubt” মানে অবিশ্বাস; প্রশ্ন থাকলে “question”।", "office"],
  ["fa-batchmate", "C1", "He is my batchmate.", "We were in the same year at university.", "“Batchmate” উপমহাদেশীয় শব্দ; বিদেশিরা বুঝতে না-ও পারে।", "introductions"],
  // C2: style and precision
  ["fa-comma-splice", "C2", "The data was clear, we changed the plan.", "The data was clear, so we changed the plan.", "দুটো স্বাধীন বাক্য শুধু কমা দিয়ে জোড়া যায় না; “so”, সেমিকোলন বা পূর্ণচ্ছেদ লাগে।", "grammar"],
  ["fa-nominalisation", "C2", "The implementation of the reduction of costs was achieved.", "We cut costs.", "অতিরিক্ত বিশেষ্য (nominalisation) লেখাকে ভারী করে। কর্তা আর ক্রিয়া স্পষ্ট রাখুন।", "office"],
  ["fa-passive-blame", "C2", "Mistakes were made.", "I made a mistake.", "Passive দিয়ে দায় এড়ানো যায়, কিন্তু তাতে আস্থা কমে।", "office"],
  ["fa-redundant-pairs", "C2", "The end result is the final outcome.", "The result is…", "End result, final outcome, past history: একই কথা দুবার।", "grammar"],
  ["fa-begs-question", "C2", "This begs the question: what next?", "This raises the question: what next?", "যুক্তিবিদ্যায় “begs the question” মানে চক্রাকার যুক্তি; প্রশ্ন তোলা বোঝাতে “raises”।", "grammar"],
  ["fa-disinterested", "C2", "Students seem disinterested in grammar.", "Students seem uninterested in grammar.", "Disinterested = নিরপেক্ষ; uninterested = আগ্রহহীন।", "grammar"],
  ["fa-enormity", "C2", "The enormity of the stadium amazed me.", "The sheer size of the stadium amazed me.", "“Enormity” মানে ভয়াবহ অন্যায়ের মাত্রা, আকার নয়।", "grammar"],
  ["fa-fortuitous", "C2", "It was fortuitous that we won.", "We were fortunate to win.", "Fortuitous = আকস্মিক, সৌভাগ্যবশত নয়।", "grammar"],
  ["fa-subjunctive", "C2", "I suggest that he attends the meeting.", "I suggest that he attend the meeting.", "আনুষ্ঠানিক ইংরেজিতে suggest/insist/recommend that-এর পরে subjunctive (base form)।", "grammar"],
  ["fa-inversion", "C2", "Not only he finished early but also helped others.", "Not only did he finish early, but he also helped others.", "বাক্যের শুরুতে negative adverbial থাকলে inversion হয়।", "grammar"],
  ["fa-hardly-when", "C2", "Hardly I had arrived, the meeting started.", "Hardly had I arrived when the meeting started.", "“Hardly… when”, “No sooner… than” কাঠামোয় inversion লাগে।", "grammar"],
  ["fa-whose-who", "C2", "The client, who's account was hacked, called.", "The client, whose account was hacked, called.", "Who's = who is; মালিকানায় “whose”।", "grammar"],
  ["fa-preposition-end", "C2", "This is the project on which I worked on.", "This is the project I worked on. / This is the project on which I worked.", "Preposition একবারই বসবে, আগে বা শেষে।", "grammar"],
  ["fa-hyperbole-report", "C2", "Sales increased massively and incredibly.", "Sales rose by 40% in the second quarter.", "রিপোর্টে বিশেষণের বদলে সংখ্যা দিন; precision-ই বিশ্বাসযোগ্যতা।", "office"],
];

export const advancedFixes: BanglishFix[] = rows.map(([id, level, wrong, right, bnWhy, category]) => ({ id, level, wrong, right, bnWhy, category }));
