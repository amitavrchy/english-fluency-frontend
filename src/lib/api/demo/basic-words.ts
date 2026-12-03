import type { CefrLevel, Word } from "../types";

/**
 * Everyday A1–B1 words with an example each. One line per word:
 * lemma | part of speech | level | Bangla | example | Bangla example
 */
const rows = `
family | NOUN | A1 | পরিবার | My family lives in Khulna. | আমার পরিবার খুলনায় থাকে।
friend | NOUN | A1 | বন্ধু | She is my best friend. | সে আমার সবচেয়ে ভালো বন্ধু।
house | NOUN | A1 | বাড়ি | Our house has a small garden. | আমাদের বাড়িতে ছোট একটা বাগান আছে।
water | NOUN | A1 | পানি | Can I have some water, please? | একটু পানি দেবেন?
food | NOUN | A1 | খাবার | The food here is delicious. | এখানকার খাবার সুস্বাদু।
money | NOUN | A1 | টাকা | I don't have much money with me. | আমার কাছে বেশি টাকা নেই।
school | NOUN | A1 | স্কুল | My brother goes to school by bus. | আমার ভাই বাসে স্কুলে যায়।
work | VERB | A1 | কাজ করা | I work in a bank. | আমি ব্যাংকে কাজ করি।
eat | VERB | A1 | খাওয়া | We eat rice every day. | আমরা প্রতিদিন ভাত খাই।
drink | VERB | A1 | পান করা | I drink tea in the morning. | সকালে চা পান করি।
sleep | VERB | A1 | ঘুমানো | I sleep for seven hours. | আমি সাত ঘণ্টা ঘুমাই।
buy | VERB | A1 | কেনা | I want to buy a new phone. | নতুন একটা ফোন কিনতে চাই।
sell | VERB | A1 | বিক্রি করা | They sell fresh fish. | তারা টাটকা মাছ বিক্রি করে।
open | VERB | A1 | খোলা | The shop opens at nine. | দোকান নয়টায় খোলে।
close | VERB | A1 | বন্ধ করা | Please close the door. | দরজাটা বন্ধ করুন।
happy | ADJECTIVE | A1 | খুশি | I'm happy to see you. | তোমাকে দেখে খুশি হলাম।
sad | ADJECTIVE | A1 | দুঃখিত, মন খারাপ | She looks sad today. | আজ তাকে মন খারাপ দেখাচ্ছে।
hot | ADJECTIVE | A1 | গরম | It's very hot in May. | মে মাসে খুব গরম।
cold | ADJECTIVE | A1 | ঠান্ডা | The water is too cold. | পানিটা খুব ঠান্ডা।
big | ADJECTIVE | A1 | বড় | Dhaka is a big city. | ঢাকা একটা বড় শহর।
small | ADJECTIVE | A1 | ছোট | I live in a small flat. | আমি ছোট একটা ফ্ল্যাটে থাকি।
cheap | ADJECTIVE | A1 | সস্তা | Vegetables are cheap in winter. | শীতে সবজি সস্তা।
expensive | ADJECTIVE | A1 | দামি | This hotel is very expensive. | এই হোটেলটা খুব দামি।
early | ADVERB | A1 | সকাল সকাল, আগে | I get up early. | আমি সকাল সকাল উঠি।
late | ADVERB | A1 | দেরিতে | Sorry, I'm late. | দুঃখিত, দেরি হয়ে গেল।
tired | ADJECTIVE | A1 | ক্লান্ত | I'm tired after work. | কাজের পর ক্লান্ত লাগে।
hungry | ADJECTIVE | A1 | ক্ষুধার্ত | Are you hungry? | তোমার খিদে পেয়েছে?
weather | NOUN | A1 | আবহাওয়া | The weather is nice today. | আজ আবহাওয়া চমৎকার।
ticket | NOUN | A1 | টিকিট | I bought a train ticket. | ট্রেনের একটা টিকিট কিনলাম।
station | NOUN | A1 | স্টেশন | The station is near my house. | স্টেশন আমার বাসার কাছে।
doctor | NOUN | A1 | ডাক্তার | I need to see a doctor. | ডাক্তার দেখাতে হবে।
teacher | NOUN | A1 | শিক্ষক | Our teacher is very kind. | আমাদের শিক্ষক খুব দয়ালু।
morning | NOUN | A1 | সকাল | I walk every morning. | প্রতি সকালে হাঁটি।
evening | NOUN | A1 | সন্ধ্যা | We have tea in the evening. | সন্ধ্যায় আমরা চা খাই।
week | NOUN | A1 | সপ্তাহ | I'll see you next week. | আগামী সপ্তাহে দেখা হবে।
month | NOUN | A1 | মাস | Eid is next month. | আগামী মাসে ঈদ।
price | NOUN | A1 | দাম | What's the price of this shirt? | এই শার্টটার দাম কত?
help | VERB | A1 | সাহায্য করা | Can you help me, please? | একটু সাহায্য করবেন?
wait | VERB | A1 | অপেক্ষা করা | Please wait here. | এখানে অপেক্ষা করুন।
call | VERB | A1 | ফোন করা | I'll call you tonight. | আজ রাতে ফোন করব।
travel | VERB | A2 | ভ্রমণ করা | We travel to Sylhet every winter. | প্রতি শীতে সিলেট বেড়াতে যাই।
arrive | VERB | A2 | পৌঁছানো | The train arrives at six. | ট্রেন ছয়টায় পৌঁছায়।
leave | VERB | A2 | ছেড়ে যাওয়া, রওনা দেওয়া | We leave at noon. | দুপুরে রওনা দেব।
choose | VERB | A2 | বেছে নেওয়া | Choose any colour you like. | পছন্দের যেকোনো রং বেছে নাও।
decide | VERB | A2 | সিদ্ধান্ত নেওয়া | I decided to learn English. | ইংরেজি শেখার সিদ্ধান্ত নিলাম।
forget | VERB | A2 | ভুলে যাওয়া | Don't forget your umbrella. | ছাতা ভুলো না।
carry | VERB | A2 | বহন করা | Can you carry this bag? | এই ব্যাগটা নিতে পারবে?
change | VERB | A2 | বদলানো | I need to change my plans. | পরিকল্পনা বদলাতে হবে।
explain | VERB | A2 | ব্যাখ্যা করা | Can you explain this again? | আবার বুঝিয়ে বলবেন?
invite | VERB | A2 | দাওয়াত দেওয়া | They invited us to the wedding. | তারা আমাদের বিয়েতে দাওয়াত দিল।
order | VERB | A2 | অর্ডার দেওয়া | Let's order some food. | কিছু খাবার অর্ডার দিই।
pay | VERB | A2 | টাকা দেওয়া | Can I pay by card? | কার্ডে দেওয়া যাবে?
rent | NOUN | A2 | ভাড়া | The rent is due on the first. | মাসের এক তারিখে ভাড়া দিতে হয়।
neighbour | NOUN | A2 | প্রতিবেশী | Our neighbour is very friendly. | আমাদের প্রতিবেশী খুব বন্ধুসুলভ।
journey | NOUN | A2 | যাত্রা | The journey took five hours. | যাত্রায় পাঁচ ঘণ্টা লাগল।
luggage | NOUN | A2 | মালপত্র | My luggage is too heavy. | আমার মালপত্র খুব ভারী।
passport | NOUN | A2 | পাসপোর্ট | Don't lose your passport. | পাসপোর্ট হারিও না।
medicine | NOUN | A2 | ওষুধ | Take this medicine twice a day. | দিনে দুবার এই ওষুধ খাবে।
holiday | NOUN | A2 | ছুটি | We went to Cox's Bazar for our holiday. | ছুটিতে কক্সবাজার গিয়েছিলাম।
hobby | NOUN | A2 | শখ | My hobby is gardening. | আমার শখ বাগান করা।
interesting | ADJECTIVE | A2 | আকর্ষণীয় | It was an interesting film. | সিনেমাটা আকর্ষণীয় ছিল।
boring | ADJECTIVE | A2 | বিরক্তিকর | The lecture was boring. | বক্তৃতাটা বিরক্তিকর ছিল।
busy | ADJECTIVE | A2 | ব্যস্ত | I'm busy this afternoon. | আজ বিকেলে আমি ব্যস্ত।
crowded | ADJECTIVE | A2 | ভিড়ে ঠাসা | The bus was very crowded. | বাসে খুব ভিড় ছিল।
quiet | ADJECTIVE | A2 | শান্ত, নিরিবিলি | The library is quiet. | লাইব্রেরি নিরিবিলি।
noisy | ADJECTIVE | A2 | কোলাহলপূর্ণ | Our street is noisy at night. | রাতে আমাদের রাস্তা কোলাহলপূর্ণ।
healthy | ADJECTIVE | A2 | স্বাস্থ্যকর | Fruit is healthy. | ফল স্বাস্থ্যকর।
dangerous | ADJECTIVE | A2 | বিপজ্জনক | Driving fast is dangerous. | জোরে গাড়ি চালানো বিপজ্জনক।
comfortable | ADJECTIVE | A2 | আরামদায়ক | This chair is comfortable. | এই চেয়ারটা আরামদায়ক।
famous | ADJECTIVE | A2 | বিখ্যাত | He's a famous singer. | তিনি একজন বিখ্যাত গায়ক।
polite | ADJECTIVE | A2 | ভদ্র | Please be polite to customers. | গ্রাহকদের সাথে ভদ্র থাকুন।
usually | ADVERB | A2 | সাধারণত | I usually walk to work. | সাধারণত হেঁটে অফিসে যাই।
sometimes | ADVERB | A2 | মাঝে মাঝে | Sometimes I cook dinner. | মাঝে মাঝে রাতের খাবার রান্না করি।
already | ADVERB | A2 | ইতিমধ্যে | I've already eaten. | আমি ইতিমধ্যে খেয়ে নিয়েছি।
abroad | ADVERB | A2 | বিদেশে | My cousin works abroad. | আমার চাচাতো ভাই বিদেশে কাজ করে।
borrow | VERB | A2 | ধার নেওয়া | Can I borrow your pen? | তোমার কলমটা নিতে পারি?
mistake | NOUN | A2 | ভুল | Everyone makes mistakes. | সবাই ভুল করে।
answer | NOUN | A2 | উত্তর | I don't know the answer. | উত্তরটা জানি না।
question | NOUN | A2 | প্রশ্ন | May I ask a question? | একটা প্রশ্ন করতে পারি?
address | NOUN | A2 | ঠিকানা | What's your address? | আপনার ঠিকানা কী?
message | NOUN | A2 | বার্তা | I sent you a message. | তোমাকে একটা বার্তা পাঠিয়েছি।
improve | VERB | B1 | উন্নতি করা | I want to improve my English. | ইংরেজির উন্নতি করতে চাই।
manage | VERB | B1 | সামলানো, পরিচালনা করা | She manages a small team. | সে একটা ছোট দল পরিচালনা করে।
prepare | VERB | B1 | প্রস্তুতি নেওয়া | I'm preparing for an interview. | ইন্টারভিউর প্রস্তুতি নিচ্ছি।
recommend | VERB | B1 | সুপারিশ করা | Can you recommend a good book? | একটা ভালো বই সুপারিশ করবেন?
suggest | VERB | B1 | পরামর্শ দেওয়া | I suggest we leave early. | আমার পরামর্শ, আমরা আগে বের হই।
complain | VERB | B1 | অভিযোগ করা | He complained about the noise. | সে আওয়াজ নিয়ে অভিযোগ করল।
compare | VERB | B1 | তুলনা করা | Compare the prices before buying. | কেনার আগে দাম তুলনা করো।
describe | VERB | B1 | বর্ণনা করা | Describe your favourite place. | তোমার প্রিয় জায়গার বর্ণনা দাও।
discuss | VERB | B1 | আলোচনা করা | Let's discuss it tomorrow. | কাল এ নিয়ে আলোচনা করি।
expect | VERB | B1 | আশা করা, প্রত্যাশা করা | I expect an answer by Monday. | সোমবারের মধ্যে উত্তর আশা করি।
encourage | VERB | B1 | উৎসাহ দেওয়া | My parents encouraged me to study. | বাবা-মা আমাকে পড়তে উৎসাহ দিয়েছেন।
mention | VERB | B1 | উল্লেখ করা | She mentioned your name. | সে তোমার নাম উল্লেখ করল।
avoid | VERB | B1 | এড়িয়ে চলা | Try to avoid sugary drinks. | চিনিযুক্ত পানীয় এড়িয়ে চলো।
include | VERB | B1 | অন্তর্ভুক্ত করা | The price includes breakfast. | দামে নাশতা অন্তর্ভুক্ত।
reduce | VERB | B1 | কমানো | We need to reduce costs. | খরচ কমাতে হবে।
increase | VERB | B1 | বাড়ানো | Prices increased last year. | গত বছর দাম বেড়েছে।
succeed | VERB | B1 | সফল হওয়া | Hard work helps you succeed. | কঠোর পরিশ্রম সফল হতে সাহায্য করে।
advice | NOUN | B1 | পরামর্শ | Thanks for your advice. | পরামর্শের জন্য ধন্যবাদ।
career | NOUN | B1 | পেশাজীবন | She has a successful career. | তার পেশাজীবন সফল।
environment | NOUN | B1 | পরিবেশ | We must protect the environment. | আমাদের পরিবেশ রক্ষা করতে হবে।
habit | NOUN | B1 | অভ্যাস | Reading is a good habit. | পড়া একটা ভালো অভ্যাস।
knowledge | NOUN | B1 | জ্ঞান | He has a lot of knowledge about history. | ইতিহাস নিয়ে তার অনেক জ্ঞান।
problem | NOUN | B1 | সমস্যা | Traffic is a big problem here. | এখানে যানজট বড় সমস্যা।
solution | NOUN | B1 | সমাধান | We found a simple solution. | আমরা একটা সহজ সমাধান পেলাম।
advantage | NOUN | B1 | সুবিধা | One advantage of the city is jobs. | শহরের একটা সুবিধা হলো চাকরি।
disadvantage | NOUN | B1 | অসুবিধা | The main disadvantage is the cost. | প্রধান অসুবিধা হলো খরচ।
attitude | NOUN | B1 | মনোভাব | She has a positive attitude. | তার মনোভাব ইতিবাচক।
goal | NOUN | B1 | লক্ষ্য | My goal is to study abroad. | আমার লক্ষ্য বিদেশে পড়া।
memory | NOUN | B1 | স্মৃতি | I have happy memories of my village. | গ্রামের সুখের স্মৃতি আছে।
success | NOUN | B1 | সাফল্য | The event was a big success. | অনুষ্ঠানটা বড় সাফল্য পেয়েছে।
traffic | NOUN | B1 | যানজট, যানবাহন | The traffic was terrible today. | আজ যানজট ভয়াবহ ছিল।
pollution | NOUN | B1 | দূষণ | Air pollution is getting worse. | বায়ুদূষণ আরও খারাপ হচ্ছে।
communication | NOUN | B1 | যোগাযোগ | Good communication is important at work. | কাজে ভালো যোগাযোগ জরুরি।
friendly | ADJECTIVE | B1 | বন্ধুসুলভ | The staff were very friendly. | কর্মীরা খুব বন্ধুসুলভ ছিলেন।
honest | ADJECTIVE | B1 | সৎ | Please be honest with me. | আমার সাথে সৎ থাকো।
patient | ADJECTIVE | B1 | ধৈর্যশীল | Teachers need to be patient. | শিক্ষকদের ধৈর্যশীল হতে হয়।
proud | ADJECTIVE | B1 | গর্বিত | I'm proud of my daughter. | মেয়েকে নিয়ে আমি গর্বিত।
nervous | ADJECTIVE | B1 | নার্ভাস, উদ্বিগ্ন | I feel nervous before exams. | পরীক্ষার আগে নার্ভাস লাগে।
surprised | ADJECTIVE | B1 | অবাক | I was surprised by the news. | খবরটা শুনে অবাক হলাম।
disappointed | ADJECTIVE | B1 | হতাশ | She was disappointed with her result. | ফলাফলে সে হতাশ হলো।
necessary | ADJECTIVE | B1 | প্রয়োজনীয় | Is it necessary to book in advance? | আগে থেকে বুক করা কি প্রয়োজন?
possible | ADJECTIVE | B1 | সম্ভব | Is it possible to change the date? | তারিখ বদলানো কি সম্ভব?
similar | ADJECTIVE | B1 | একই রকম | Our ideas are very similar. | আমাদের ভাবনা প্রায় একই রকম।
different | ADJECTIVE | B1 | আলাদা | Every city is different. | প্রতিটা শহর আলাদা।
suddenly | ADVERB | B1 | হঠাৎ | Suddenly, the lights went out. | হঠাৎ বিদ্যুৎ চলে গেল।
probably | ADVERB | B1 | সম্ভবত | It will probably rain. | সম্ভবত বৃষ্টি হবে।
recently | ADVERB | B1 | সম্প্রতি | I recently started a new job. | সম্প্রতি নতুন চাকরি শুরু করেছি।
especially | ADVERB | B1 | বিশেষ করে | I love fruit, especially mangoes. | ফল ভালোবাসি, বিশেষ করে আম।
however | ADVERB | B1 | তবে, তবুও | The plan is good. However, it's expensive. | পরিকল্পনা ভালো। তবে খরচ বেশি।
although | PHRASE | B1 | যদিও | Although it rained, we went out. | বৃষ্টি হলেও আমরা বের হলাম।
`;

/** Words already in the core dictionary or story library are skipped. */
export function basicWords(existingLemmas: Set<string>): Word[] {
  const out: Word[] = [];
  for (const line of rows.trim().split("\n")) {
    const [lemma, pos, level, bn, example, exBn] = line.split("|").map((part) => part.trim());
    if (existingLemmas.has(lemma.toLowerCase())) continue;
    const id = `e-${lemma.toLowerCase().replace(/[^a-z]+/g, "-")}`;
    out.push({
      id,
      lemma,
      partOfSpeech: pos,
      level: level as CefrLevel,
      ipa: null,
      banglaPronunciation: null,
      audioUrl: null,
      frequencyRank: null,
      bnLearnerNote: null,
      meanings: [{ id: `m-${id}`, position: 1, bnMeaning: bn, enDefinition: "" }],
      examples: [{ en: example, bn: exBn, answer: example.split(/[^A-Za-z'-]+/).find((t) => t.toLowerCase().startsWith(lemma.toLowerCase().slice(0, Math.max(3, lemma.length - 2)))) ?? lemma }],
    });
    existingLemmas.add(lemma.toLowerCase());
  }
  return out;
}
