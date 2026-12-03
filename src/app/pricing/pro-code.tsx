"use client";

import { useId, useState } from "react";
import { learner, useLearner } from "@/lib/learner/store";

/** Lets a learner who already paid paste the Pro code the backend issued. */
export function ProCode() {
  const state = useLearner();
  const [value, setValue] = useState("");
  const id = useId();

  if (state.proToken) {
    return (
      <div className="mt-8 flex flex-wrap items-center gap-3 rounded-sheet bg-leaf-wash px-5 py-4 text-leaf">
        <p className="font-semibold">Pro is active on this device. AI reviews are on after each practice call.</p>
        <button type="button" onClick={() => learner.setProToken(null)} className="btn btn-quiet min-h-10 text-ink">
          Remove code
        </button>
      </div>
    );
  }

  return (
    <form
      className="mt-8 max-w-xl"
      onSubmit={(event) => {
        event.preventDefault();
        if (value.trim()) learner.setProToken(value);
      }}
    >
      <label htmlFor={id} className="font-semibold">
        Already paid? Enter your Pro code
      </label>
      <div className="mt-1 flex gap-2">
        <input
          id={id}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          autoComplete="off"
          spellCheck={false}
          className="min-h-12 min-w-0 flex-1 rounded-control bg-sheet px-4 font-mono text-sm shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
        />
        <button type="submit" className="btn btn-ink">Activate</button>
      </div>
    </form>
  );
}
