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
  // Close matches while typing: words that start with what was typed, advanced words first.
  const suggestions =
    !match && clean.length > 1
      ? (words.data ?? []).filter((word) => word.lemma.toLowerCase().startsWith(clean) && word.lemma.toLowerCase() !== clean).slice(0, 6)
      : [];

  return (
    <div>
      <PageHeader
        title="I heard a word"
        bn="নতুন শুনলাম"
        description="Words from your own day are the easiest to remember. Type it and we’ll look it up in over 4,000 words, then it joins your reviews."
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
              if (!alreadySaved) learner.toggleSaved(match.id, match.lemma, match.meanings?.[0]?.bnMeaning ?? bn.trim(), "heard");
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

          {suggestions.length ? (
            <div>
              <p className="text-sm font-semibold text-ink-soft">Did you mean</p>
              <ul className="mt-1 flex flex-wrap gap-2">
                {suggestions.map((word) => (
                  <li key={word.id}>
                    <button
                      type="button"
                      onClick={() => setLemma(word.lemma)}
                      className="rounded-full px-3 py-1.5 text-left shadow-[inset_0_0_0_1.5px_var(--mist)] hover:shadow-[inset_0_0_0_1.5px_var(--ink-soft)]"
                    >
                      <span lang="en" className="font-semibold">{word.lemma}</span>
                      <span className="ml-2 text-sm text-ink-soft">
                        {word.level}{word.meanings?.[0]?.bnMeaning ? `, ${word.meanings[0].bnMeaning}` : word.locked ? ", Pro" : ""}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {match ? (
            <div className="sheet flex items-start gap-3 p-4">
              <div className="flex-1">
                <p className="font-semibold">Found it in the dictionary</p>
                {match.meanings?.[0]?.bnMeaning ? (
                  <p className="text-lg">{match.meanings[0].bnMeaning}</p>
                ) : match.locked ? (
                  <p className="text-sm text-ink-soft">Pro word — upgrade to Pro to see full meaning &amp; examples.</p>
                ) : null}
                {match.meanings?.[0]?.enDefinition ? <p lang="en" className="text-ink-soft">{match.meanings[0].enDefinition}</p> : null}
                <p className="text-sm text-ink-soft">
                  {match.level}
                  {match.ipa ? `, ${match.ipa}` : ""}
                  {match.banglaPronunciation ? ` “${match.banglaPronunciation}”` : ""}
                </p>
                {match.examples?.[0] ? <p lang="en" className="mt-1 font-phrase">{match.examples[0].en}</p> : null}
                {!match.examples?.length && match.context?.bn ? <p className="mt-1 font-phrase text-ink-soft">“{match.context.bn}”</p> : null}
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
