/**
 * What the admin panel can edit, and how each kind of content is laid out as a form.
 * Field kinds:
 *  - text / textarea / number: a single value
 *  - level: A1–C2 (optional unless `required`)
 *  - select: one of `options`
 *  - list: one value per line, stored as a string array
 *  - paragraphs: paragraphs separated by a blank line, stored as a string array
 *  - json: any nested value, edited as JSON
 */
export type FieldKind = "text" | "textarea" | "number" | "level" | "select" | "list" | "paragraphs" | "json";

export interface Field {
  key: string;
  label: string;
  kind: FieldKind;
  options?: string[];
  required?: boolean;
  hint?: string;
}

/** How the item is sent to the API. */
export type ResourceMode = "content" | "word" | "flat";

export interface Resource {
  /** URL segment under /admin on the API, e.g. "content/phrases" or "words". */
  path: string;
  /** Key in the /admin/summary counts. */
  countKey: string;
  label: string;
  bn: string;
  mode: ResourceMode;
  /** Field that holds the item's id: "id", "slug" (grammar lessons) or "" for API-generated ids. */
  idField: string;
  fields: Field[];
  /** Starting document for "New". */
  template: Record<string, unknown>;
  /** Single document, no list (placement test). */
  singleton?: boolean;
}

const LEVEL: Field = { key: "level", label: "Level", kind: "level" };
const REQUIRED_LEVEL: Field = { ...LEVEL, required: true };

export const resources: Resource[] = [
  {
    path: "content/missions",
    countKey: "missions",
    label: "Missions",
    bn: "মিশন",
    mode: "content",
    idField: "id",
    fields: [
      { key: "id", label: "Id", kind: "text", required: true, hint: "Lowercase with hyphens, e.g. job-interview. Must also be added to MissionId in the app." },
      { key: "title", label: "Title", kind: "text", required: true },
      { key: "bnTitle", label: "Bangla title", kind: "text", required: true },
      { key: "forWhom", label: "Who it is for", kind: "text", required: true },
      { key: "dateQuestion", label: "Date question", kind: "text", required: true },
      { key: "wordIds", label: "Word ids", kind: "list", hint: "One word id per line, e.g. b-negotiate" },
      { key: "steps", label: "Steps", kind: "json", hint: "[{ id, kind, title, bnTitle, minutes, href }]. kind: phrases, rehearse, fixes, shadow, words, prompt, grammar, story" },
    ],
    template: {
      id: "",
      title: "",
      bnTitle: "",
      forWhom: "",
      dateQuestion: "When is it?",
      wordIds: [],
      steps: [{ id: "x-1", kind: "phrases", title: "", bnTitle: "", minutes: 4, href: "/say" }],
    },
  },
  {
    path: "content/phrases",
    countKey: "phrases",
    label: "Say it phrases",
    bn: "বলতে চাই",
    mode: "content",
    idField: "id",
    fields: [
      { key: "id", label: "Id", kind: "text", required: true },
      { key: "bn", label: "What the learner wants to say (Bangla)", kind: "text", required: true },
      { key: "situation", label: "Situation", kind: "text", required: true },
      LEVEL,
      { key: "roman", label: "Banglish search words", kind: "list", hint: "One per line: deri hobe, late" },
      { key: "missionIds", label: "Missions", kind: "list", hint: "One mission id per line" },
      { key: "variants", label: "English versions", kind: "json", hint: '[{ "en": "...", "register": "casual" | "polite" | "formal", "note": "optional" }]' },
    ],
    template: { id: "", bn: "", situation: "", level: "B1", roman: [], missionIds: [], variants: [{ en: "", register: "polite" }] },
  },
  {
    path: "content/rehearsals",
    countKey: "rehearsals",
    label: "Practice calls",
    bn: "রিহার্সাল",
    mode: "content",
    idField: "id",
    fields: [
      { key: "id", label: "Id", kind: "text", required: true },
      { key: "title", label: "Title", kind: "text", required: true },
      { key: "bnTitle", label: "Bangla title", kind: "text", required: true },
      { key: "missionId", label: "Mission id", kind: "text", required: true },
      LEVEL,
      { key: "minutes", label: "Minutes", kind: "number", required: true },
      { key: "partner", label: "Partner", kind: "json", hint: '{ "name": "Ms. Rahman", "role": "HR manager" }' },
      { key: "lines", label: "Lines", kind: "json", hint: '[{ "speaker": "them", "en", "bn" }, { "speaker": "you", "en": "sample", "hints": [], "seconds": 30 }]' },
    ],
    template: {
      id: "",
      title: "",
      bnTitle: "",
      missionId: "job-interview",
      level: "B1",
      minutes: 4,
      partner: { name: "", role: "" },
      lines: [
        { speaker: "them", en: "", bn: "" },
        { speaker: "you", en: "", hints: [], seconds: 30 },
      ],
    },
  },
  {
    path: "content/fixes",
    countKey: "fixes",
    label: "Red pen fixes",
    bn: "লাল কলম",
    mode: "content",
    idField: "id",
    fields: [
      { key: "id", label: "Id", kind: "text", required: true },
      { key: "wrong", label: "Wrong", kind: "text", required: true },
      { key: "right", label: "Right", kind: "text", required: true },
      { key: "bnWhy", label: "Why, in Bangla", kind: "textarea", required: true },
      { key: "category", label: "Category", kind: "select", options: ["office", "daily", "introductions", "grammar"], required: true },
      LEVEL,
    ],
    template: { id: "", wrong: "", right: "", bnWhy: "", category: "daily", level: "B1" },
  },
  {
    path: "content/stories",
    countKey: "stories",
    label: "Stories",
    bn: "গল্প",
    mode: "content",
    idField: "id",
    fields: [
      { key: "id", label: "Id", kind: "text", required: true, hint: "Series chapters use series-id-number, e.g. office-3" },
      { key: "title", label: "Title", kind: "text", required: true },
      { key: "bnTitle", label: "Bangla title", kind: "text", required: true },
      { key: "blurb", label: "Blurb", kind: "textarea" },
      REQUIRED_LEVEL,
      { key: "minutes", label: "Minutes", kind: "number", required: true },
      { key: "missionId", label: "Mission id (optional)", kind: "text" },
      { key: "paragraphs", label: "Story", kind: "paragraphs", required: true, hint: "Blank line between paragraphs. Mark words as [[shown form|word-id]], e.g. [[negotiated|b-negotiate]]." },
      { key: "series", label: "Series (optional)", kind: "json", hint: '{ "id", "title", "bnTitle", "chapter": 1 }' },
    ],
    template: { id: "", title: "", bnTitle: "", blurb: "", level: "B2", minutes: 5, paragraphs: [""] },
  },
  {
    path: "content/story-series",
    countKey: "story-series",
    label: "Story series",
    bn: "গল্পের সিরিজ",
    mode: "content",
    idField: "id",
    fields: [
      { key: "id", label: "Id", kind: "text", required: true },
      { key: "title", label: "Title", kind: "text", required: true },
      { key: "bnTitle", label: "Bangla title", kind: "text", required: true },
      { key: "blurb", label: "Blurb", kind: "textarea" },
      REQUIRED_LEVEL,
      { key: "theme", label: "Theme", kind: "text", required: true },
      { key: "storyIds", label: "Chapter story ids, in order", kind: "list", required: true },
      { key: "wordCount", label: "New words in the series", kind: "number" },
    ],
    template: { id: "", title: "", bnTitle: "", blurb: "", level: "C1", theme: "", storyIds: [], wordCount: 0 },
  },
  {
    path: "content/sound-pairs",
    countKey: "sound-pairs",
    label: "Sound pairs",
    bn: "শব্দজোড়া",
    mode: "content",
    idField: "id",
    fields: [
      { key: "id", label: "Id", kind: "text", required: true },
      { key: "contrast", label: "Contrast", kind: "text", required: true, hint: "e.g. v / w" },
      { key: "a", label: "Word A", kind: "text", required: true },
      { key: "b", label: "Word B", kind: "text", required: true },
      { key: "bnTip", label: "Tip in Bangla", kind: "textarea", required: true },
      LEVEL,
    ],
    template: { id: "", contrast: "", a: "", b: "", bnTip: "", level: "A2" },
  },
  {
    path: "content/grammar-lessons",
    countKey: "grammar-lessons",
    label: "Grammar lessons",
    bn: "গ্রামার",
    mode: "content",
    idField: "slug",
    fields: [
      { key: "slug", label: "Slug", kind: "text", required: true },
      { key: "title", label: "Title", kind: "text", required: true },
      { key: "bnTitle", label: "Bangla title", kind: "text", required: true },
      REQUIRED_LEVEL,
      { key: "intro", label: "Why it matters (Bangla)", kind: "textarea", required: true },
      { key: "rules", label: "Rules", kind: "json", hint: '[{ "en", "bn" }]' },
      { key: "examples", label: "Examples", kind: "json", hint: '[{ "en", "bn" }]' },
      { key: "mistakes", label: "Mistakes", kind: "json", hint: '[{ "wrong", "right", "bnWhy" }]' },
      { key: "quiz", label: "Quiz", kind: "json", hint: '[{ "prompt": "… ___ …", "options": [], "answer": "one of the options" }]' },
    ],
    template: {
      slug: "",
      title: "",
      bnTitle: "",
      level: "B1",
      intro: "",
      rules: [{ en: "", bn: "" }],
      examples: [{ en: "", bn: "" }],
      mistakes: [],
      quiz: [{ prompt: "", options: ["", ""], answer: "" }],
    },
  },
  {
    path: "words",
    countKey: "words",
    label: "Words",
    bn: "শব্দ",
    mode: "word",
    idField: "id",
    fields: [
      { key: "id", label: "Id", kind: "text", required: true, hint: "b-… for library words, e.g. b-negotiate" },
      { key: "lemma", label: "Word", kind: "text", required: true },
      { key: "partOfSpeech", label: "Part of speech", kind: "select", options: ["NOUN", "VERB", "ADJECTIVE", "ADVERB", "PHRASE", "PHRASAL_VERB", "IDIOM", "PREPOSITION", "CONJUNCTION", "PRONOUN", "DETERMINER", "INTERJECTION"], required: true },
      REQUIRED_LEVEL,
      { key: "ipa", label: "IPA", kind: "text" },
      { key: "banglaPronunciation", label: "Bangla pronunciation", kind: "text" },
      { key: "stress", label: "Stress, e.g. ne-GO-ti-ate", kind: "text" },
      { key: "meanings", label: "Meanings", kind: "json", hint: '[{ "bnMeaning": "…", "enDefinition": "…" }]' },
      { key: "examples", label: "Examples", kind: "json", hint: '[{ "en": "…", "bn": "…", "answer": "the exact word form in the sentence" }]' },
      { key: "chunks", label: "Common phrases", kind: "json", hint: '[{ "en", "bn" }]' },
      { key: "bnHook", label: "Memory hook (Bangla)", kind: "textarea" },
      { key: "soundTrap", label: "Sound trap (Bangla)", kind: "textarea" },
      { key: "bnLearnerNote", label: "Learner note (Bangla)", kind: "textarea" },
      { key: "context", label: "Story context", kind: "json", hint: '{ "bn": "sentence", "storyId": "office-1" }' },
    ],
    template: {
      id: "",
      lemma: "",
      partOfSpeech: "VERB",
      level: "B2",
      meanings: [{ bnMeaning: "", enDefinition: "" }],
      examples: [],
    },
  },
  {
    path: "shadowing",
    countKey: "shadowing",
    label: "Shadowing lines",
    bn: "শ্যাডোয়িং",
    mode: "flat",
    idField: "",
    fields: [
      { key: "text", label: "English line", kind: "textarea", required: true },
      { key: "bnTranslation", label: "Bangla", kind: "textarea", required: true },
      REQUIRED_LEVEL,
      { key: "topic", label: "Topic", kind: "text" },
      { key: "audioUrl", label: "Audio URL (optional)", kind: "text" },
    ],
    template: { text: "", bnTranslation: "", level: "B1", topic: "", audioUrl: "" },
  },
  {
    path: "prompts",
    countKey: "prompts",
    label: "Speaking prompts",
    bn: "স্পিকিং প্রশ্ন",
    mode: "flat",
    idField: "",
    fields: [
      { key: "prompt", label: "Prompt", kind: "textarea", required: true },
      { key: "bnPrompt", label: "Bangla", kind: "textarea" },
      REQUIRED_LEVEL,
      { key: "topic", label: "Topic", kind: "text" },
      { key: "prepSeconds", label: "Prep seconds", kind: "number" },
      { key: "speakSeconds", label: "Speak seconds", kind: "number" },
      { key: "usefulPhrases", label: "Useful phrases", kind: "json", hint: '[{ "en": "…" }]' },
    ],
    template: { prompt: "", bnPrompt: "", level: "B1", topic: "", prepSeconds: 15, speakSeconds: 60, usefulPhrases: [] },
  },
  {
    path: "content/placement",
    countKey: "placement",
    label: "Placement test",
    bn: "লেভেল যাচাই",
    mode: "content",
    idField: "",
    singleton: true,
    fields: [
      { key: "bands", label: "Frequency bands", kind: "json", hint: '[{ "from": 1, "to": 1000, "words": [] }]' },
      { key: "pseudo", label: "Made-up words", kind: "list" },
    ],
    template: { bands: [], pseudo: [] },
  },
];

export const resourceByPath = (path: string | null) => resources.find((resource) => resource.path === path);
