# Bolo (English Fluency) — Frontend

Web app for an English learning tool built for **native Bangla speakers**. It focuses on the two things
that hold most learners back, the **vocabulary gap** and **speaking fluency**, with grammar and progress
tracking around them. Backend: [english-fluency-backend](https://github.com/amitavrchy/english-fluency-backend).

> **AI only in the paid coach.** Everything free is AI-free: content (words, Bangla meanings, stories,
> drills, grammar) is curated, and practice logic is rule-based (spaced repetition, streaks, answer checking).
> The one paid feature, the **AI Interview Coach**, reviews practice-call answers through the separate
> [english-fluency-ai](https://github.com/amitavrchy/english-fluency-ai) service (`NEXT_PUBLIC_AI_URL`).

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · TanStack Query · Zod · Vitest.
Same stack as `education-frontend`. Fonts: Anek Bangla + Tiro Bangla.

## Quick start

```bash
cp .env.example .env.local     # NEXT_PUBLIC_API_URL points to the backend (default http://localhost:4000/api/v1)
npm install
npm run dev                    # http://localhost:3001
```

Start the backend first (see its README) so the pages have data.

## Pages

The app is organised around a **mission**: a real event the learner names (job interview, visa
interview, client call, IELTS speaking, new office job, going abroad) and its date. Today's plan is
spread over the days left.

| Route | Purpose |
| --- | --- |
| `/` | Today: countdown to the mission and today's steps, daily goal, due reviews |
| `/missions` | Pick a mission and its date |
| `/say` | Say it (বলতে চাই): search in Bangla, Banglish or English, get casual/polite/formal English |
| `/rehearse`, `/rehearse/[id]` | Practice call: scripted partner speaks, learner answers against a timer, recorded on-device |
| `/jam` | Jam mode: hands-free listen-and-repeat for commutes |
| `/fixes` | Red pen: common Banglish mistakes corrected, reason in Bangla, test mode |
| `/vocabulary` | Words hub: today's session, mission word set, tools, full word list |
| `/review` | Learning session: meet (sound before spelling) → choice → gap-fill → typed / say-aloud recall, look-alike comparison, "use it today" |
| `/stories`, `/stories/[id]` | গল্পে শব্দ: Bangla stories with English target words; tap for sound, meaning, memory hook; quiz at the end |
| `/vocabulary/placement` | Yes/no vocabulary-size test with made-up words to correct for guessing |
| `/vocabulary/heard` | Save a word heard in real life (also the PWA share target) |
| `/vocabulary/sounds` | Minimal pairs for sounds Bangla lacks (v/w, s/sh, p/f, t/th, z/j) |
| `/speaking` | Shadowing with record-and-compare; timed prompts |
| `/grammar` | Grammar topics by level |
| `/progress` | Streak, minutes, 12-week calendar, daily goal |
| `/pricing` | Free / Pro / Interview sprint (prices in `src/config/plans.ts`, payment not wired) |

### How word learning works (all rule-based, `src/lib/vocab/`, `src/lib/learner/logic.ts`)

- **Deadline-aware spacing**: mission words get review gaps of ~40% of the days left, with the last review the day before the event; normal SM-2 spacing afterwards.
- **Mission word sets**: each mission lists the words its conversations need; new words per day are spread so all are met two days before the date.
- **Chunks, not single words**: every word carries collocations ("meet a deadline") and a real example used for gap-fill.
- **Recognition → production**: card mode moves from choice to gap-fill to typed or spoken recall as a word gets stronger; typed answers get letter-by-letter feedback.
- **Look-alikes apart**: confusable words (borrow/lend, remind/remember) are never introduced together; they are compared once both are known.
- **Pronunciation first**: new words show sound, Bangla respelling and stress before spelling; sound traps are flagged.
- **Bangla memory hooks**, **"use it today"** own-sentence prompts, and **placement** by vocabulary size.

### Content and learner state

- Content goes through `src/lib/api/endpoints.ts`. With `NEXT_PUBLIC_DEMO_CONTENT=true` (the default) it
  comes from the bundled set in `src/lib/api/demo/`; set it to `false` to use the backend. Missions,
  phrases, rehearsals and fixes need new backend endpoints under `/life/*` (shapes in `src/lib/api/types.ts`).
- Learner state (mission, steps, streak, saved words) lives in `localStorage` (`src/lib/learner/store.ts`)
  until auth lands; its shape mirrors the backend models so it can be uploaded on first sign-in.
- Audio: curated `audioUrl` when present, otherwise the browser's built-in speech voice (local, no service).
  Recordings stay on the device as blob URLs.

## Content, database and admin panel

- **Landing page:** `/` explains the product. The learner's daily plan lives at `/today`.
- **Built-in content:** `src/lib/api/demo` holds 4,000+ words, 400+ stories, missions, phrases, practice calls, fixes,
  sound pairs, grammar lessons, shadowing lines and prompts. `NEXT_PUBLIC_DEMO_CONTENT` (default `true`) serves it
  without a backend.
- **Database seed:** `npm run content:export` writes all of it as JSON into
  `../english-fluency-backend/prisma/seed-data/content/`. There, run `npm run db:deploy && npm run db:seed`.
- **Reading from the backend:** set `NEXT_PUBLIC_DEMO_CONTENT=false` and `NEXT_PUBLIC_API_URL`. The app then reads `/life/*` from the API.
- **Admin panel (`/admin`):**
  - Covers every content type: list, search, level and status filters, structured forms (or raw JSON), create, edit and delete.
  - Sign in with the backend's `ADMIN_API_KEY`. The key is kept only for the browser tab's session.
  - Edits reach learners when the app reads from the backend.

## Design

Ink indigo on cool paper, marigold for the mission, leaf for done, red pen only for corrections.
Anek Bangla (one family for both scripts; width axis for the countdown numerals) and Tiro Bangla for
phrases being learned. Headings hang from a **matra** rule (`matra` utility in `globals.css`), the stroke
Bangla letters hang from. Tokens and utilities live in `src/app/globals.css`.

## Scripts

`npm run check` = typecheck + lint + tests + build. Also `dev`, `build`, `start`, `lint`, `test`.

## Repository guards

- `main` requires a pull request, the `malware-check` status check and signed commits (GitHub rulesets); force pushes are blocked everywhere.
- `.github/workflows/malware-check.yml` scans every push/PR. CI (`ci.yml`) runs typecheck, lint, tests and build.
- Never commit `.env*` (except `.env.example`) or `node_modules`.
