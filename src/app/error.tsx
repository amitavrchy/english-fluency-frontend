"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-10">
      <h1 className="matra text-h1">This page stopped loading.</h1>
      <p className="mt-2 text-ink-soft">Your progress is safe on this phone. Reload this page to carry on.</p>
      <button type="button" onClick={reset} className="btn btn-ink mt-6">
        Reload this page
      </button>
    </div>
  );
}
