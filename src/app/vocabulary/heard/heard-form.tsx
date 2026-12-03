"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId, useState } from "react";
import { ListenButton } from "@/components/listen-button";
import { PageHeader } from "@/components/page-header";
import { listAllWords } from "@/lib/api/endpoints";
import { learner, useLearner } from "@/lib/learner/store";

/** Pulls a single English word out of shared text (e.g. a shared YouTube caption or link title). */
function firstWord(text: string | null): string {
  if (!text) return "";
  const match = text.toLowerCase().match(/[a-z][a-z'-]{1,30}/);
  return match ? match[0] : "";
}

export function HeardForm() {
  const params = useSearchParams();
  const state = useLearner();
  const words = useQuery({ queryKey: ["all-words"], queryFn: listAllWords });
  const [lemma, setLemma] = useState(() => firstWord(params.get("text") ?? params.get("title")));
  const [bn, setBn] = useState("");
  const [savedId, setSavedId] = useState<string | null>(null);
  const wordId = useId();
  const meaningId = useId();

  const clean = lemma.trim().toLowerCase();
  const match = clean.length > 1 ? words.data?.find((word) => word.lemma === clean) : undefined;
  const alreadySaved = match ? !!state.saved[match.id] : false;

  return (
    <div>
      <PageHeader
        title="I heard a word"
        bn="নতুন শুনলাম"
        description="Words from your own day are the easiest to remember. Save it now and it joins your reviews."
      />

      {savedId ? (
        <div className="sheet p-6" aria-live="polite">
          <p className="text-h2">Saved “{state.saved[savedId]?.lemma}”.</p>
          <p className="mt-1 text-ink-soft">You’ll meet it in your next session.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button type="button" onClick={() => { setSavedId(null); setLemma(""); setBn(""); }} className="btn btn-ink">
              Save another word
            </button>
            <Link href="/review" className="btn btn-quiet">Start a session</Link>
          </div>
        </div>
      ) : (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            if (!clean) return;
            if (match) {
              if (!alreadySaved) learner.toggleSaved(match.id, match.lemma, match.meanings[0]?.bnMeaning ?? "", "heard");
              setSavedId(match.id);
            } else {
              setSavedId(learner.saveHeard(clean, bn));
            }
          }}
          className="max-w-xl space-y-5"
        >
          <div>
            <label htmlFor={wordId} className="font-semibold">The word</label>
            <input
              id={wordId}
              lang="en"
              autoFocus
              autoCapitalize="off"
              autoComplete="off"
              value={lemma}
              onChange={(event) => setLemma(event.target.value)}
              placeholder="e.g. postpone"
              className="mt-1 block min-h-13 w-full rounded-control bg-sheet px-4 font-phrase text-xl shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
            />
          </div>

          {match ? (
            <div className="sheet flex items-start gap-3 p-4">
              <div className="flex-1">
                <p className="font-semibold">Found it in the dictionary</p>
                <p className="text-lg">{match.meanings[0]?.bnMeaning}</p>
                <p className="text-sm text-ink-soft">
                  {match.ipa} “{match.banglaPronunciation}”
                </p>
              </div>
              <ListenButton text={match.lemma} audioUrl={match.audioUrl} />
            </div>
          ) : clean.length > 1 ? (
            <div>
              <label htmlFor={meaningId} className="font-semibold">What do you think it means? (in Bangla)</label>
              <p className="text-sm text-ink-soft">It’s not in our dictionary yet. Your own meaning is enough to start.</p>
              <input
                id={meaningId}
                value={bn}
                onChange={(event) => setBn(event.target.value)}
                placeholder="যেমন: পিছিয়ে দেওয়া"
                required
                className="mt-1 block min-h-12 w-full rounded-control bg-sheet px-4 shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
              />
            </div>
          ) : null}

          <button type="submit" disabled={!clean || alreadySaved} className="btn btn-ink">
            {alreadySaved ? "Already in your words" : "Save the word"}
          </button>
          <p className="text-sm text-ink-soft">
            Tip: install the app on your phone, then share a word from YouTube or Chrome straight to it.
          </p>
        </form>
      )}
    </div>
  );
}
