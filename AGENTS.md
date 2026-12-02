# English Fluency web app — notes for contributors and coding agents

- **No AI in the product.** Do not add LLM/OpenAI/Gemini or speech-scoring API calls to the app.
- Priorities: vocabulary gap and speaking fluency for Bangla speakers first, then grammar and the rest.
- All data comes from `english-fluency-backend` through `src/lib/api`; no hard-coded content in components.
- Next.js 16: check `node_modules/next/dist/docs/` before using unfamiliar APIs.
- Before pushing run `npm run check`. Commits must be signed; `main` is protected (PR + `malware-check`).
