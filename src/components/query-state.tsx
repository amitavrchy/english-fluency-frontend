"use client";

import type { ReactNode } from "react";
import { ProUnlockCard } from "@/components/pro-gate";
import { ApiError } from "@/lib/api/client";

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <div role="status" className="space-y-3" aria-label={label}>
      {[0, 1, 2].map((row) => (
        <div key={row} className="h-20 animate-pulse rounded-sheet bg-mist/50" />
      ))}
    </div>
  );
}

export function ErrorBlock({ error }: { error: unknown }) {
  if (error instanceof ApiError && (error.code === "PRO_REQUIRED" || error.status === 402 || error.status === 403)) {
    return <ProUnlockCard message={error.message} />;
  }
  const message =
    error instanceof ApiError && error.code === "NETWORK"
      ? "Can't reach the server. Check your connection, then reload the page."
      : error instanceof ApiError
        ? error.message
        : "This section didn't load. Reload the page to try again.";
  return (
    <p role="alert" className="rounded-sheet bg-redpen-wash px-5 py-4 text-redpen">
      {message}
    </p>
  );
}

export function EmptyBlock({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="rounded-sheet border-2 border-dashed border-mist px-6 py-8 text-ink-soft">
      <p>{children}</p>
      {action ? <div className="mt-4">{action}</div> : null}
    </div>
  );
}
