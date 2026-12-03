import { lesson } from "./lesson";

/** Lessons for the A1–B2 topics already listed on the grammar page. */
export const basicLessons = [
  lesson("be-verb", "I am, you are, he is", "am, is, are কখন", "A1", "বাংলায় “আমি ছাত্র” বলতে ক্রিয়া লাগে না, কিন্তু ইংরেজিতে am/is/are লাগবেই। এটা বাদ দেওয়া সবচেয়ে প্রচলিত ভুল।", `
R: I → am; he, she, it → is; you, we, they → are | আমি = am; সে/এটা = is; তুমি/আমরা/তারা = are
R: Use be before nouns, adjectives and places | পরিচয়, অবস্থা বা জায়গা বোঝাতে be লাগে
R: Negative: add not (isn't, aren't, I'm not) | না বোঝাতে not; “I amn't” হয় না
E: I am a student. | আমি একজন ছাত্র।
E: She is tired today. | সে আজ ক্লান্ত।
E: They are at the office. | তারা অফিসে আছে।
M: He a doctor. | He is a doctor. | বাংলার মতো ক্রিয়া বাদ দেওয়া যাবে না।
M: I am agree. | I agree. | agree নিজেই ক্রিয়া; সাথে am লাগে না।
Q: My parents ___ in Sylhet. | is / are / am | are
Q: The meeting ___ at ten. | are / is / am | is
Q: I ___ not hungry. | is / am / are | am
`),
  lesson("do-does-questions", "Do you…? Does she…?", "do/does দিয়ে প্রশ্ন", "A1", "বাংলায় প্রশ্ন বানাতে শুধু সুর বদলাই। ইংরেজিতে সাধারণ বর্তমানে do/does সামনে আনতে হয়।", `
R: Do + I/you/we/they + base verb? | আমি/তুমি/আমরা/তারা হলে do
R: Does + he/she/it + base verb (no -s)? | সে/এটা হলে does, আর ক্রিয়ায় -s থাকবে না
R: Short answers: Yes, I do. / No, she doesn't. | ছোট উত্তরে do/does ফিরে আসে
E: Do you work on Saturdays? | আপনি কি শনিবারে কাজ করেন?
E: Does she speak English? | সে কি ইংরেজি বলে?
E: Where does he live? | সে কোথায় থাকে?
M: Does she speaks English? | Does she speak English? | does থাকলে ক্রিয়ায় আর -s নয়।
M: You like tea? | Do you like tea? | আনুষ্ঠানিক প্রশ্নে do লাগবে।
Q: ___ your brother live in Dhaka? | Do / Does / Is | Does
Q: Does the shop ___ at nine? | opens / open / opening | open
Q: Where ___ you study? | does / do / are | do
`),
  lesson("present-simple-vs-continuous", "I work vs I am working", "সাধারণ বর্তমান বনাম চলমান বর্তমান", "A2", "অভ্যাস না এখনকার কাজ? বাংলায় “করি” আর “করছি” আলাদা, ইংরেজিতেও তাই, কিন্তু কিছু ক্রিয়া কখনো -ing নেয় না।", `
R: Present simple for habits, routines and facts | অভ্যাস, রুটিন আর চিরসত্য
R: Present continuous for now and temporary situations | এই মুহূর্তে বা সাময়িকভাবে চলছে
R: State verbs (know, want, like, need) rarely take -ing | জানা, চাওয়া, পছন্দ: এগুলো সাধারণত -ing নেয় না
E: I work in a bank. | আমি ব্যাংকে কাজ করি।
E: I'm working from home this week. | এই সপ্তাহে বাসা থেকে কাজ করছি।
E: Water boils at 100 degrees. | পানি ১০০ ডিগ্রিতে ফোটে।
M: I am knowing the answer. | I know the answer. | know অবস্থাবাচক; -ing হয় না।
M: She is going to office every day. | She goes to the office every day. | প্রতিদিন = অভ্যাস = present simple।
Q: Listen! Someone ___ at the door. | knocks / is knocking / knock | is knocking
Q: I ___ coffee every morning. | am drinking / drink / drinks | drink
Q: I ___ what you mean. | understand / am understanding / understanding | understand
`),
  lesson("questions-word-order", "Word order in questions", "প্রশ্নে শব্দের ক্রম", "A2", "বাংলায় প্রশ্নশব্দ বাক্যের যেকোনো জায়গায় বসে। ইংরেজিতে ক্রম নির্দিষ্ট: প্রশ্নশব্দ, সহায়ক ক্রিয়া, কর্তা, মূল ক্রিয়া।", `
R: Question word + auxiliary + subject + verb | Wh-word → সাহায্যকারী ক্রিয়া → কর্তা → মূল ক্রিয়া
R: With be: question word + be + subject | be থাকলে সরাসরি উল্টে দাও
R: Subject questions need no do: Who called? | কর্তা নিজেই প্রশ্ন হলে do লাগে না
E: Where do you work? | আপনি কোথায় কাজ করেন?
E: What time is the meeting? | মিটিং কয়টায়?
E: Who sent this email? | এই ইমেইল কে পাঠিয়েছে?
M: Where you are going? | Where are you going? | are কর্তার আগে বসবে।
M: What you said? | What did you say? | অতীতে did লাগবে, ক্রিয়া মূল রূপে।
Q: How long ___ you lived here? | did / have / are | have
Q: Why ___ late yesterday? | you were / were you / did you | were you
Q: Who ___ the window? | did break / broke / breaked | broke
`),
  lesson("articles", "A, an and the", "আর্টিকেল: কখন কোনটা", "A2", "বাংলায় আর্টিকেল নেই, তাই আমরা প্রায়ই বাদ দিই বা ভুল জায়গায় দিই। নিয়মগুলো সহজ।", `
R: A/an for one thing mentioned for the first time | প্রথমবার উল্লেখ করা একটা কিছু
R: An before a vowel sound: an hour, a university | স্বরধ্বনির আগে an; বানান নয়, উচ্চারণ দেখো
R: The for something specific or already known | নির্দিষ্ট বা আগে উল্লেখ করা জিনিস
R: No article for general plurals and most names | সাধারণভাবে বহুবচন আর নামের আগে আর্টিকেল নয়
E: I bought a phone. The phone is great. | একটা ফোন কিনলাম। ফোনটা দারুণ।
E: She's an engineer. | সে একজন প্রকৌশলী।
E: Dogs are loyal. | কুকুর বিশ্বস্ত হয়।
M: He is engineer. | He is an engineer. | পেশার আগে a/an লাগে।
M: I'm going to the Bangladesh. | I'm going to Bangladesh. | দেশের নামে the নয় (ব্যতিক্রম: the UK, the USA)।
Q: She waited for ___ hour. | a / an / the | an
Q: ___ sun rises in the east. | A / The / An | The
Q: I love ___ music. | the / a / (no article) | (no article)
`),
  lesson("prepositions-time", "In, on and at for time", "সময়ের প্রিপোজিশন", "A2", "বাংলায় সব জায়গায় “-এ” বা “তে”। ইংরেজিতে সময়ের মাপ অনুযায়ী in, on, at।", `
R: At for clock times and exact points: at 5, at night | নির্দিষ্ট সময়
R: On for days and dates: on Monday, on 26 March | দিন আর তারিখ
R: In for months, years, seasons and parts of the day | মাস, বছর, ঋতু, সকাল/বিকেল
E: The class starts at nine. | ক্লাস নয়টায় শুরু।
E: I was born on 3 May. | আমি ৩ মে জন্মেছি।
E: We'll travel in December. | আমরা ডিসেম্বরে ভ্রমণ করব।
M: See you in Friday. | See you on Friday. | দিনের আগে on।
M: I'll call you on the morning. | I'll call you in the morning. | সকাল/বিকেল = in the morning।
Q: The shop closes ___ 10 pm. | in / on / at | at
Q: Eid is ___ Thursday this year. | at / on / in | on
Q: I started this job ___ 2022. | on / at / in | in
`),
  lesson("plurals-uncountable", "Information, advice, furniture", "যেসব শব্দ গোনা যায় না", "A2", "কিছু শব্দ ইংরেজিতে গোনা যায় না, তাই -s বা a/an নেয় না। বাংলায় এগুলো স্বাভাবিকভাবে বহুবচন হয় বলে ভুল হয়।", `
R: Uncountable nouns have no plural: information, advice, furniture, luggage, news | এগুলোর বহুবচন নেই
R: Use some, much, a lot of, or a piece of | পরিমাণ বোঝাতে some/much/a piece of
R: News is singular: The news is good. | news একবচন
E: Can you give me some advice? | কিছু পরামর্শ দেবেন?
E: I have two pieces of luggage. | আমার দুটো ব্যাগ আছে।
E: The equipment is new. | যন্ত্রপাতি নতুন।
M: Please send me the informations. | Please send me the information. | information-এ -s হয় না।
M: She gave me an advice. | She gave me some advice / a piece of advice. | a/an বসে না।
Q: How much ___ do you have? | luggages / luggage / a luggage | luggage
Q: The news ___ shocking. | are / were / was | was
Q: I need ___ information. | an / some / many | some
`),
  lesson("past-simple", "I went, I saw, I did", "সাধারণ অতীত", "A2", "শেষ হয়ে যাওয়া কাজ, নির্দিষ্ট অতীত সময়ে। নিয়মিত ক্রিয়ায় -ed, অনিয়মিতগুলো মুখস্থ করতে হয়।", `
R: Regular verbs add -ed: worked, played | নিয়মিত ক্রিয়ায় -ed
R: Irregular verbs change: go → went, see → saw | অনিয়মিত ক্রিয়ার রূপ বদলায়
R: Questions and negatives use did + base verb | প্রশ্ন আর না-বাচকে did, ক্রিয়া মূল রূপে
E: I visited Cox's Bazar last year. | গত বছর কক্সবাজার গিয়েছিলাম।
E: She didn't come yesterday. | সে গতকাল আসেনি।
E: Did you finish the report? | রিপোর্ট শেষ করেছ?
M: I didn't went. | I didn't go. | did-এর পরে মূল রূপ।
M: Yesterday I go to the market. | Yesterday I went to the market. | অতীত সময় = অতীত রূপ।
Q: We ___ the film last night. | see / saw / seen | saw
Q: Did she ___ the bus? | missed / miss / misses | miss
Q: They ___ to Sylhet in 2019. | move / moved / moving | moved
`),
  lesson("future-will-going-to", "I'll vs I'm going to", "ভবিষ্যৎ: will না going to", "A2", "দুটোই ভবিষ্যৎ, কিন্তু অর্থে পার্থক্য আছে: হঠাৎ সিদ্ধান্ত বনাম আগের পরিকল্পনা।", `
R: Will for instant decisions, promises and offers | হঠাৎ সিদ্ধান্ত, প্রতিশ্রুতি, প্রস্তাব
R: Going to for plans already made | আগে থেকে ঠিক করা পরিকল্পনা
R: Going to for predictions with evidence | চোখের সামনে লক্ষণ দেখে অনুমান
E: The phone's ringing. I'll get it. | ফোন বাজছে। আমি ধরছি।
E: I'm going to study in Canada next year. | আগামী বছর কানাডায় পড়তে যাচ্ছি।
E: Look at those clouds. It's going to rain. | মেঘ দেখো। বৃষ্টি হবে।
M: I will marry next month. | I'm getting married next month. | ঠিক করা আয়োজনে present continuous বা going to।
M: I'm going to help you with that bag! | I'll help you with that bag! | তাৎক্ষণিক প্রস্তাবে will।
Q: I've decided. I ___ learn French. | will / am going to / going | am going to
Q: Don't worry, I ___ tell anyone. | won't / am not going / not | won't
Q: Watch out! You ___ fall! | will / are going to / go | are going to
`),
  lesson("modals-ability", "Can, could, be able to", "পারা বোঝানো", "A2", "ক্ষমতা বোঝাতে can, অতীতে could, আর অন্য কালের জন্য be able to।", `
R: Can for present ability | এখন পারি
R: Could for general past ability | অতীতে সাধারণভাবে পারতাম
R: Was able to for one specific success in the past | অতীতে একবার সফলভাবে পেরেছিলাম
R: Will be able to for future | ভবিষ্যতে পারব
E: I can speak three languages. | আমি তিনটা ভাষা বলতে পারি।
E: She could swim when she was five. | পাঁচ বছর বয়সে সে সাঁতার জানত।
E: We were able to catch the last train. | আমরা শেষ ট্রেনটা ধরতে পেরেছিলাম।
M: I will can come. | I will be able to come. | দুটো মোডাল একসাথে বসে না।
M: He cans drive. | He can drive. | can-এ -s হয় না।
Q: After months of practice, I ___ pass the test. | could / was able to / can | was able to
Q: ___ you help me, please? | Can / Able / Do | Can
Q: She ___ finish it by Friday. | will can / will be able to / cans | will be able to
`),
  lesson("comparatives", "Bigger, more expensive, better", "তুলনা করা", "A2", "দুটো জিনিসের তুলনায় ছোট বিশেষণে -er, বড়গুলোতে more, আর কিছু অনিয়মিত।", `
R: Short adjectives add -er + than: cheaper than | ছোট শব্দে -er
R: Long adjectives use more: more comfortable than | বড় শব্দে more
R: Irregular: good → better, bad → worse, far → further | অনিয়মিত রূপ
E: Dhaka is bigger than Khulna. | ঢাকা খুলনার চেয়ে বড়।
E: This hotel is more expensive than that one. | এই হোটেলটা ওটার চেয়ে দামি।
E: My English is better now. | আমার ইংরেজি এখন ভালো।
M: more better | better | better নিজেই তুলনামূলক; more লাগে না।
M: She is taller from me. | She is taller than me. | তুলনায় than, from নয়।
Q: Trains are ___ than buses. | more fast / faster / fastest | faster
Q: Today is ___ than yesterday. | worse / more bad / badder | worse
Q: This chair is ___ than that one. | comfortabler / more comfortable / most comfortable | more comfortable
`),
  lesson("superlatives", "The biggest, the best", "সবচেয়ে বোঝানো", "A2", "তিন বা তার বেশির মধ্যে সর্বোচ্চ বোঝাতে the + -est বা the most।", `
R: The + adjective-est for short words: the tallest | ছোট শব্দে the …est
R: The most + long adjective: the most beautiful | বড় শব্দে the most
R: Use in for places and groups, of for periods | জায়গা বা দলে in, সময়ে of
E: It's the tallest building in Dhaka. | এটা ঢাকার সবচেয়ে উঁচু ভবন।
E: She's the most talented player in the team. | সে দলের সবচেয়ে প্রতিভাবান খেলোয়াড়।
E: It was the best day of my life. | এটা আমার জীবনের সেরা দিন।
M: He is most smart student. | He is the smartest student. | the লাগবে, আর smart ছোট শব্দ।
M: the best of the world | the best in the world | জায়গায় in।
Q: That was ___ meal I've ever had. | the best / the better / best | the best
Q: She is the ___ person I know. | kindest / most kind / kinder | kindest
Q: It's the busiest month ___ the year. | in / of / at | of
`),
  lesson("prepositions-place", "In, on, at for places", "জায়গার প্রিপোজিশন", "A2", "জায়গা বোঝাতেও in, on, at আলাদা। বাংলার “-এ” সবকটার কাজ করে, তাই গুলিয়ে যায়।", `
R: In for enclosed spaces, cities and countries | ভেতরে, শহর, দেশ
R: On for surfaces, floors and streets | উপরিতলে, তলায়, রাস্তায়
R: At for points and addresses: at the bus stop, at home | নির্দিষ্ট বিন্দু বা ঠিকানা
E: The keys are in my bag. | চাবি আমার ব্যাগের ভেতরে।
E: Our office is on the third floor. | আমাদের অফিস তিনতলায়।
E: I'll meet you at the gate. | গেটে দেখা করব।
M: I live at Dhaka. | I live in Dhaka. | শহরে in।
M: He is in the bus stop. | He is at the bus stop. | নির্দিষ্ট বিন্দুতে at।
Q: The picture is ___ the wall. | in / on / at | on
Q: She's ___ home today. | in / at / on | at
Q: My cousin lives ___ Canada. | on / at / in | in
`),
  lesson("present-perfect", "I have done vs I did", "প্রেজেন্ট পারফেক্ট", "B1", "বাংলায় “করেছি” দুই কালেই চলে। ইংরেজিতে সময় উল্লেখ থাকলে past simple, ফলাফল বা অভিজ্ঞতায় present perfect।", `
R: Present perfect for experience: Have you ever…? | জীবনের অভিজ্ঞতা
R: Present perfect for a past action with a result now | অতীতের কাজ, ফল এখনো আছে
R: Past simple with a finished time: yesterday, in 2020 | নির্দিষ্ট শেষ হওয়া সময় থাকলে past simple
E: I've been to India twice. | আমি দুবার ভারত গিয়েছি।
E: She has lost her phone. | সে ফোন হারিয়েছে (এখনো পায়নি)।
E: I visited Agra in 2019. | ২০১৯ সালে আগ্রা গিয়েছিলাম।
M: I have seen him yesterday. | I saw him yesterday. | yesterday থাকলে present perfect নয়।
M: Did you ever eat sushi? | Have you ever eaten sushi? | অভিজ্ঞতায় present perfect।
Q: I ___ my homework. Can I go out? | finished / have finished / finish | have finished
Q: She ___ to London last summer. | has gone / went / has been | went
Q: ___ you ever met a celebrity? | Did / Have / Do | Have
`),
  lesson("past-continuous", "I was working when…", "চলমান অতীত", "B1", "অতীতে কিছু চলছিল, তখন আরেকটা কিছু ঘটল। গল্প বলায় এটা খুব কাজের।", `
R: Was/were + -ing for an action in progress in the past | অতীতে চলছিল
R: Past continuous + when + past simple for an interruption | চলার মাঝে হঠাৎ কিছু ঘটা
R: While + past continuous for two actions at the same time | একই সময়ে দুটো কাজ
E: I was cooking when the lights went out. | রান্না করছিলাম, তখন বিদ্যুৎ চলে গেল।
E: While she was studying, he was watching TV. | সে পড়ছিল, আর ও টিভি দেখছিল।
E: What were you doing at eight last night? | কাল রাত আটটায় কী করছিলে?
M: I was knowing him then. | I knew him then. | অবস্থাবাচক ক্রিয়া -ing নেয় না।
M: When I walked home, it started to rain. | While I was walking home, it started to rain. | চলমান কাজ বোঝাতে past continuous।
Q: We ___ dinner when you called. | had / were having / have | were having
Q: She ___ while I was talking. | was leaving / left / leaves | left
Q: What ___ at midnight? | did you do / were you doing / you were doing | were you doing
`),
  lesson("present-perfect-since-for", "Since vs for", "since আর for", "B1", "কতদিন ধরে? দৈর্ঘ্য বোঝাতে for, শুরুর বিন্দু বোঝাতে since। দুটোই present perfect চায়।", `
R: For + a length of time: for three years | সময়ের দৈর্ঘ্য
R: Since + a starting point: since 2020, since Monday | শুরুর সময়
R: Use present perfect, not present simple | “I am here since…” নয়, “I have been here since…”
E: I've lived here for ten years. | দশ বছর ধরে এখানে থাকি।
E: She's worked at the bank since 2018. | সে ২০১৮ থেকে ব্যাংকে কাজ করছে।
E: How long have you known him? | ওকে কতদিন ধরে চেনো?
M: I am working here since two years. | I have been working here for two years. | কাল আর প্রিপোজিশন দুটোই ঠিক করতে হবে।
M: since three months | for three months | দৈর্ঘ্যে for।
Q: I've had this phone ___ last year. | for / since / from | since
Q: They've been married ___ a long time. | since / for / during | for
Q: How long ___ you been waiting? | are / have / did | have
`),
  lesson("modals-advice", "Should, ought to, had better", "পরামর্শ দেওয়া", "B1", "পরামর্শের জোর আলাদা: should নরম, had better জোরালো সতর্কতা।", `
R: Should / ought to for general advice | সাধারণ পরামর্শ
R: Had better for strong advice with a warning | না করলে বিপদ, এমন জোরালো পরামর্শ
R: Shouldn't for advising against | না করার পরামর্শ
E: You should drink more water. | তোমার আরও পানি খাওয়া উচিত।
E: You'd better leave now, or you'll miss the flight. | এখনই রওনা দাও, নইলে ফ্লাইট মিস করবে।
E: You shouldn't skip breakfast. | নাস্তা বাদ দেওয়া উচিত না।
M: You should to see a doctor. | You should see a doctor. | should-এর পরে to নয়।
M: You had better to hurry. | You had better hurry. | had better-এর পরেও to নয়।
Q: You look tired. You ___ rest. | should / should to / ought | should
Q: We'd better ___ a taxi. | take / to take / taking | take
Q: You ___ eat so much sugar. | shouldn't / don't should / hadn't | shouldn't
`),
  lesson("gerund-infinitive", "I enjoy reading / I want to read", "-ing না to", "B1", "কিছু ক্রিয়ার পরে -ing, কিছুর পরে to। বাংলায় এমন পার্থক্য নেই, তাই মুখস্থ জোড়া শিখতে হয়।", `
R: Enjoy, avoid, finish, mind, suggest + -ing | এগুলোর পরে -ing
R: Want, decide, hope, plan, agree + to | এগুলোর পরে to
R: After prepositions, always -ing: interested in learning | প্রিপোজিশনের পরে সবসময় -ing
R: Stop, remember, try change meaning | কিছু ক্রিয়ায় দুটোই চলে, অর্থ বদলায়
E: I enjoy cooking. | রান্না করতে ভালো লাগে।
E: She decided to quit. | সে ছেড়ে দেওয়ার সিদ্ধান্ত নিল।
E: I'm looking forward to meeting you. | আপনার সাথে দেখা হওয়ার অপেক্ষায় আছি।
M: I look forward to meet you. | I look forward to meeting you. | এখানে to প্রিপোজিশন, তাই -ing।
M: He suggested to go. | He suggested going. | suggest-এর পরে -ing।
Q: Would you mind ___ the window? | to close / closing / close | closing
Q: We hope ___ you soon. | seeing / to see / see | to see
Q: She's good at ___ people. | to manage / managing / manage | managing
`),
  lesson("passive-voice", "It was built in 1971", "কর্মবাচ্য", "B1", "কে করেছে তা গুরুত্বপূর্ণ নয়, কী হয়েছে সেটা মুখ্য। খবর আর অফিসের লেখায় খুব প্রচলিত।", `
R: be + past participle: is made, was built, has been sent | be + ক্রিয়ার তৃতীয় রূপ
R: Add by + agent only if it matters | কে করেছে জরুরি হলে by
R: Use passive when the doer is unknown or obvious | কর্তা অজানা বা স্পষ্ট হলে
E: The bridge was opened in 2022. | সেতুটা ২০২২ সালে খোলা হয়।
E: Your order has been shipped. | আপনার অর্ডার পাঠানো হয়েছে।
E: English is spoken in many countries. | অনেক দেশে ইংরেজি বলা হয়।
M: The email was send yesterday. | The email was sent yesterday. | তৃতীয় রূপ sent।
M: My bag stolen. | My bag was stolen. | be বাদ দেওয়া যাবে না।
Q: The results ___ next week. | will announce / will be announced / announced | will be announced
Q: This house ___ by my grandfather. | built / was built / was build | was built
Q: The report ___ already been checked. | is / has / was | has
`),
  lesson("relative-clauses", "The man who called…", "who, which, that", "B1", "দুটো বাক্য জোড়া দিয়ে কারও বা কিছুর পরিচয় দিতে who, which, that।", `
R: Who for people, which for things, that for both | মানুষে who, জিনিসে which, দুটোতেই that
R: Whose for possession | কারও মালিকানায় whose
R: Commas mean extra information; then no that | কমা দিয়ে বাড়তি তথ্য দিলে that চলে না
E: The woman who interviewed me was kind. | যিনি আমার ইন্টারভিউ নিলেন, তিনি সদয় ছিলেন।
E: This is the laptop that I bought. | এটা সেই ল্যাপটপ যেটা কিনেছি।
E: My father, who is a teacher, lives in Rajshahi. | আমার বাবা, যিনি শিক্ষক, রাজশাহী থাকেন।
M: The man which called you | The man who called you | মানুষের জন্য who।
M: The book that I bought it | The book that I bought | it আবার লাগে না।
Q: That's the girl ___ brother works with me. | who / whose / which | whose
Q: The film ___ we saw was boring. | who / which / whose | which
Q: Dhaka, ___ is the capital, is very crowded. | that / which / who | which
`),
  lesson("linking-words", "However, although, because", "বাক্য জোড়ার শব্দ", "B1", "সংযোজক শব্দ ভাবনাকে স্পষ্ট করে। কোনটা বাক্যের মাঝে বসে, কোনটা নতুন বাক্য শুরু করে, সেটাই আসল খেলা।", `
R: Although / even though + clause, in the same sentence | একই বাক্যে বৈপরীত্য
R: However starts a new sentence, followed by a comma | However নতুন বাক্যের শুরুতে, পরে কমা
R: Because + clause; because of + noun | ক্রিয়াসহ বাক্যে because, বিশেষ্যে because of
E: Although it rained, we went out. | বৃষ্টি হলেও আমরা বের হলাম।
E: The plan is good. However, it's expensive. | পরিকল্পনা ভালো। তবে খরচ বেশি।
E: The flight was delayed because of fog. | কুয়াশার কারণে ফ্লাইট দেরি হলো।
M: Although it was late, but we stayed. | Although it was late, we stayed. | although আর but একসাথে নয়।
M: because of it was raining | because it was raining | ক্রিয়াসহ বাক্যে because।
Q: ___ he was tired, he kept working. | However / Although / Because of | Although
Q: We cancelled the trip ___ the storm. | because / because of / although | because of
Q: The job pays well. ___, the hours are long. | Although / However / Because | However
`),
  lesson("used-to", "I used to live in Khulna", "আগে করতাম", "B1", "অতীতের অভ্যাস বা অবস্থা, যা এখন আর নেই। বাংলার “আগে করতাম”।", `
R: Used to + base verb for past habits and states | অতীতের অভ্যাস বা অবস্থা
R: Negative and question: didn't use to, did you use to | না আর প্রশ্নে use, used নয়
R: Be used to + -ing means to be familiar with | be used to + -ing = অভ্যস্ত থাকা
E: I used to play cricket every afternoon. | আগে প্রতি বিকেলে ক্রিকেট খেলতাম।
E: There used to be a cinema here. | এখানে আগে একটা সিনেমা হল ছিল।
E: I'm used to working late. | রাত পর্যন্ত কাজ করতে আমি অভ্যস্ত।
M: I use to live there. | I used to live there. | অতীতে used।
M: I'm used to work late. | I'm used to working late. | be used to-এর পরে -ing।
Q: She ___ be shy, but now she's confident. | used to / use to / is used to | used to
Q: Did you ___ walk to school? | used to / use to / using | use to
Q: I'm used to ___ up early. | get / getting / got | getting
`),
  lesson("polite-requests", "Could you… / Would you mind…", "ভদ্রভাবে অনুরোধ", "B1", "“Give me the file” বাংলায় স্বাভাবিক শোনালেও ইংরেজিতে রূঢ়। ভদ্র কাঠামোগুলো শেখা খুব জরুরি।", `
R: Could you + verb? is polite and safe | Could you সবচেয়ে নিরাপদ ভদ্রতা
R: Would you mind + -ing? is even softer | আরও নরম; উত্তর “No” মানে রাজি
R: I was wondering if you could… for big favours | বড় অনুরোধে আরও বিনয়
E: Could you send me the file? | ফাইলটা পাঠাবেন?
E: Would you mind closing the door? | দরজাটা বন্ধ করবেন কি?
E: I was wondering if you could help me with this. | ভাবছিলাম আপনি যদি এতে একটু সাহায্য করতেন।
M: Give me the report. | Could you give me the report? | আদেশ নয়, অনুরোধ।
M: Would you mind to wait? | Would you mind waiting? | mind-এর পরে -ing।
Q: ___ you pass the salt, please? | Could / Do / Will to | Could
Q: Would you mind ___ a bit louder? | speak / to speak / speaking | speaking
Q: I was wondering if you ___ lend me your notes. | can / could / would to | could
`),
  lesson("question-tags", "It's cold, isn't it?", "প্রশ্নের লেজ", "B2", "বাংলার “তাই না?” ইংরেজিতে প্রতিবার বদলায়: বাক্যের সহায়ক ক্রিয়া আর হ্যাঁ/না উল্টে।", `
R: Positive sentence → negative tag; negative → positive tag | হ্যাঁ-বাক্যে না-লেজ, না-বাক্যে হ্যাঁ-লেজ
R: Repeat the auxiliary; use do/does/did if there is none | একই সহায়ক ক্রিয়া, না থাকলে do
R: I am → aren't I?; Let's → shall we? | বিশেষ রূপ মনে রাখো
E: You're from Barishal, aren't you? | তুমি বরিশালের, তাই না?
E: She didn't call, did she? | সে ফোন করেনি, তাই না?
E: Let's start, shall we? | শুরু করি, কেমন?
M: You are coming, no? | You're coming, aren't you? | “no?” বাংলার অনুবাদ; লেজ বানাতে হয়।
M: He works here, isn't it? | He works here, doesn't he? | “isn't it” সব জায়গায় চলে না।
Q: It was a great film, ___? | wasn't it / isn't it / didn't it | wasn't it
Q: You haven't met him, ___? | have you / haven't you / did you | have you
Q: I'm late, ___? | amn't I / aren't I / isn't it | aren't I
`),
  lesson("indirect-questions", "Could you tell me where…?", "ভদ্রভাবে প্রশ্ন", "B2", "সরাসরি প্রশ্ন অনেক সময় রূঢ় শোনায়। ভদ্র প্রশ্নের ভেতরে প্রশ্নটা সাধারণ বাক্যের ক্রমে বসে।", `
R: Could you tell me / Do you know + question word + subject + verb | ভেতরের অংশ বাক্যের ক্রমে
R: No do/does/did in the inner question | ভেতরে do/does/did বাদ
R: Use if/whether for yes/no questions | হ্যাঁ/না প্রশ্নে if বা whether
E: Could you tell me where the station is? | স্টেশন কোথায় বলতে পারবেন?
E: Do you know what time it starts? | জানেন কয়টায় শুরু হবে?
E: I'd like to know if the room is available. | জানতে চাই রুমটা খালি আছে কি না।
M: Can you tell me where is the bank? | Can you tell me where the bank is? | ভেতরে is শেষে।
M: Do you know what time does it open? | Do you know what time it opens? | ভেতরে does নয়।
Q: Could you tell me how much ___? | does it cost / it costs / costs it | it costs
Q: I wonder ___ he'll come. | that / if / what does | if
Q: Do you know where ___? | she lives / does she live / lives she | she lives
`),
  lesson("phrasal-verbs-work", "Follow up, set up, carry on", "অফিসের ফ্রেজাল ভার্ব", "B2", "অফিসের ইংরেজিতে phrasal verb ছাড়া চলে না। এগুলো স্বাভাবিক আর কম আনুষ্ঠানিক শোনায়।", `
R: Follow up = check again later | পরে খোঁজ নেওয়া
R: Set up = arrange or organise | আয়োজন করা
R: Carry on = continue | চালিয়ে যাওয়া
R: Put off = postpone; call off = cancel | পিছিয়ে দেওয়া; বাতিল করা
E: I'll follow up with the client tomorrow. | কাল ক্লায়েন্টের সাথে আবার যোগাযোগ করব।
E: Can you set up a meeting for Monday? | সোমবার একটা মিটিং ঠিক করবেন?
E: They called off the event because of the rain. | বৃষ্টির কারণে অনুষ্ঠান বাতিল করল।
M: Let's postpone it off. | Let's put it off. | postpone একাই যথেষ্ট, বা put off।
M: I will follow the client up later. | I'll follow up with the client later. | follow up with someone।
Q: Please ___ working; I'll be back soon. | carry on / set up / call off | carry on
Q: We had to ___ the launch until May. | put off / carry on / set up | put off
Q: I'll ___ the projector before the talk. | follow up / set up / call off | set up
`),
  lesson("conditionals", "If I had… I would…", "শর্তসাপেক্ষ বাক্য", "B2", "সত্যিকারের সম্ভাবনা আর কাল্পনিক ইচ্ছার কাঠামো আলাদা। বাংলায় এক ধরনে বলি বলে গুলিয়ে যায়।", `
R: Zero: if + present, present (facts) | চিরসত্য
R: First: if + present, will (real future) | বাস্তব ভবিষ্যৎ সম্ভাবনা
R: Second: if + past, would (imagined present) | কাল্পনিক বর্তমান
R: Never will in the if-clause | if-এর অংশে will নয়
E: If you heat ice, it melts. | বরফ গরম করলে গলে যায়।
E: If it rains, we'll stay in. | বৃষ্টি হলে ঘরে থাকব।
E: If I had a car, I'd drive to work. | গাড়ি থাকলে অফিসে চালিয়ে যেতাম।
M: If it will rain, I will stay home. | If it rains, I'll stay home. | if-এর পরে will নয়।
M: If I would have money, I would buy it. | If I had money, I would buy it. | কাল্পনিক শর্তে past simple।
Q: If you ___ hard, you'll pass. | will study / study / studied | study
Q: If I ___ you, I'd apologise. | am / were / will be | were
Q: She would travel more if she ___ more time. | has / had / will have | had
`),
  lesson("second-conditional", "If I had more time, I would…", "কাল্পনিক শর্ত", "B2", "যা এখন সত্য নয়, তা কল্পনা করা। ইন্টারভিউ আর আইইএলটিএসে খুব প্রচলিত।", `
R: If + past simple, would + base verb | if + অতীত রূপ, would + মূল ক্রিয়া
R: Use were for all persons in formal English: If I were… | আনুষ্ঠানিকভাবে সবার সাথে were
R: Could and might are softer than would | could/might দিয়ে নরম সম্ভাবনা
E: If I won the lottery, I'd open a school. | লটারি জিতলে একটা স্কুল খুলতাম।
E: If I were the manager, I'd change the hours. | আমি ম্যানেজার হলে সময় বদলাতাম।
E: If we had more staff, we could finish faster. | আরও কর্মী থাকলে দ্রুত শেষ করতে পারতাম।
M: If I will be rich, I would travel. | If I were rich, I would travel. | কাল্পনিক শর্তে were।
M: If I had time, I will help. | If I had time, I would help. | দ্বিতীয় অংশে would।
Q: What would you do if you ___ a million dollars? | have / had / will have | had
Q: If she lived closer, we ___ meet more often. | will / would / are | would
Q: If I ___ taller, I'd play basketball. | am / were / will be | were
`),
  lesson("third-conditional", "If I had known, I would have…", "অতীতের আফসোস", "C1", "অতীতে যা ঘটেনি, তা কল্পনা করা: আফসোস, সমালোচনা বা স্বস্তি।", `
R: If + had + past participle, would have + past participle | if + had + তৃতীয় রূপ, would have + তৃতীয় রূপ
R: Could have / might have for possibility | সম্ভাবনায় could/might have
R: Contractions in speech: I'd have, wouldn't have | কথায় সংক্ষিপ্ত রূপ
E: If I had known, I would have called you. | জানলে তোমাকে ফোন করতাম।
E: If we hadn't left early, we would have missed the flight. | আগে না বের হলে ফ্লাইট মিস করতাম।
E: She might have won if she had trained harder. | আরও পরিশ্রম করলে সে হয়তো জিতত।
M: If I would have known, I would have come. | If I had known, I would have come. | if-এর অংশে would নয়।
M: If he had studied, he would pass. | If he had studied, he would have passed. | অতীতের ফলে would have।
Q: If you ___ me, I would have helped. | asked / had asked / would ask | had asked
Q: We ___ have been late if the taxi hadn't come. | will / would / had | would
Q: If she hadn't stayed up, she ___ so tired. | wouldn't have been / wasn't / won't be | wouldn't have been
`),
  lesson("reported-speech", "He said that…", "পরোক্ষ উক্তি", "B2", "কারও কথা অন্যকে জানাতে সময় এক ধাপ পিছিয়ে যায়, আর সর্বনাম বদলায়।", `
R: Tenses usually move back: am → was, will → would | কাল এক ধাপ পিছায়
R: Say + that; tell + person + that | say-এর পরে সরাসরি that, tell-এর পরে ব্যক্তি
R: Questions become statements: He asked where I lived | প্রশ্ন সাধারণ বাক্যের ক্রমে
E: She said that she was tired. | সে বলল সে ক্লান্ত।
E: He told me that the meeting had been cancelled. | সে জানাল মিটিং বাতিল হয়েছে।
E: They asked if I could start on Monday. | তারা জিজ্ঞেস করল সোমবার শুরু করতে পারব কি না।
M: He said me that he was busy. | He told me that he was busy. | ব্যক্তি থাকলে tell।
M: She asked where did I live. | She asked where I lived. | ভেতরে প্রশ্নের ক্রম নয়।
Q: He ___ me he would be late. | said / told / asked | told
Q: She asked me what time ___. | was it / it was / is it | it was
Q: "I will help." → He said he ___ help. | will / would / can | would
`),
];
