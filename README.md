# English Fluency — Frontend

Web app for an English learning tool built for **native Bangla speakers**. It focuses on the two things
that hold most learners back, the **vocabulary gap** and **speaking fluency**, with grammar and progress
tracking around them. Backend: [english-fluency-backend](https://github.com/amitavrchy/english-fluency-backend).

> **No AI.** The product has no LLM or AI-service calls. All content (words, Bangla meanings, audio,
> drills, grammar) is curated/imported by the backend; practice logic is rule-based (spaced repetition,
> streaks, answer checking).

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 · TanStack Query · Zod · Vitest.
Same stack as `education-frontend`. Fonts: Inter + Hind Siliguri (Bangla).

## Quick start

```bash
cp .env.example .env.local     # NEXT_PUBLIC_API_URL points to the backend (default http://localhost:4000/api/v1)
npm install
npm run dev                    # http://localhost:3001
```

Start the backend first (see its README) so the pages have data.

## Pages

| Route | Purpose |
| --- | --- |
| `/` | Overview |
| `/vocabulary` | Word list with CEFR filter + search, Bangla meaning, IPA |
| `/speaking` | Timed speaking prompts (prep + speak timer) and shadowing sentences with audio |
| `/grammar` | Grammar topics by level |
| `/progress` | Daily goal / streak cards (connected once auth lands) |

API access lives in `src/lib/api` (typed client that unwraps the backend's `{ success, data, meta }` envelope).

## Scripts

`npm run check` = typecheck + lint + tests + build. Also `dev`, `build`, `start`, `lint`, `test`.

## Repository guards

- `main` requires a pull request, the `malware-check` status check and signed commits (GitHub rulesets); force pushes are blocked everywhere.
- `.github/workflows/malware-check.yml` scans every push/PR. CI (`ci.yml`) runs typecheck, lint, tests and build.
- Never commit `.env*` (except `.env.example`) or `node_modules`.
