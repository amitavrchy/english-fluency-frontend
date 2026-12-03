# English Fluency web app — notes for contributors and coding agents

- **The core app has no AI.** Do not add LLM or speech-scoring calls here. The one AI feature, the paid AI Interview Coach, lives in `english-fluency-ai` and is reached only through `src/lib/ai/coach.ts`.
- Priorities: vocabulary gap and speaking fluency for Bangla speakers first, then grammar and the rest.
- All data comes from `english-fluency-backend` through `src/lib/api`; no hard-coded content in components.
- Next.js 16: check `node_modules/next/dist/docs/` before using unfamiliar APIs.
- Before pushing run `npm run check`. Commits must be signed; `main` is protected (PR + `malware-check`).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->
