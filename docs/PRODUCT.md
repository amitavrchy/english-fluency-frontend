# Product notes

See the backend repo's `docs/PLAN.md` for the full scope and roadmap. Frontend milestones:

1. Shell + read-only pages (this commit): Vocabulary, Speaking (timed prompt timer, shadowing audio), Grammar, Progress placeholders.
2. Auth + review session UI (flashcards with Again/Hard/Good/Easy labels from `POST /review/preview`).
3. Speaking recorder (MediaRecorder), waveform, compare with reference audio, client-side pace/pause metrics.
4. Grammar lesson + exercise player (answer checking via backend).
5. Progress charts, daily goals, streaks; PWA/offline for reviews.
