/**
 * Exports every piece of built-in learning content as JSON, for the backend seed.
 *
 *   npm run content:export                         # writes to ../english-fluency-backend/prisma/seed-data/content
 *   npm run content:export -- path/to/output/dir   # writes elsewhere
 *
 * The backend's `npm run db:seed` reads these files and upserts them, so the database serves
 * exactly what the demo set shows. Run it again whenever demo content changes.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";

process.env.NEXT_PUBLIC_DEMO_CONTENT = "true";

async function main() {
  const api = await import("../src/lib/api/endpoints");
  const { grammarLessons } = await import("../src/lib/api/demo/content");
  const out = resolve(process.argv[2] ?? "../english-fluency-backend/prisma/seed-data/content");
  mkdirSync(out, { recursive: true });

  const files: Record<string, unknown> = {
    "words.json": await api.listAllWords(),
    "stories.json": await api.listStories(),
    "story-series.json": await api.listStorySeries(),
    "missions.json": await api.listMissions(),
    "phrases.json": await api.searchPhrases({}),
    "rehearsals.json": await api.listRehearsals(),
    "fixes.json": await api.listFixes(),
    "sound-pairs.json": await api.listSoundPairs(),
    "shadowing.json": (await api.listShadowing()).items,
    "prompts.json": (await api.listPrompts()).items,
    "grammar-topics.json": (await api.listGrammarTopics()).items,
    "grammar-lessons.json": grammarLessons,
    "placement.json": await api.getPlacementSet(),
  };

  const summary: Record<string, number> = {};
  for (const [name, data] of Object.entries(files)) {
    writeFileSync(join(out, name), JSON.stringify(data, null, 1) + "\n");
    summary[name] = Array.isArray(data) ? data.length : 1;
  }
  writeFileSync(join(out, "manifest.json"), JSON.stringify({ exportedAt: new Date().toISOString(), counts: summary }, null, 2) + "\n");
  console.log(`Exported content to ${out}`);
  console.table(summary);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
