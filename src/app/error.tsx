"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="py-16 text-center">
      <h1 className="text-h1">Something went wrong</h1>
      <button type="button" onClick={reset} className="mt-4 rounded-md bg-primary px-4 py-2 text-primary-foreground">
        Try again
      </button>
    </div>
  );
}
