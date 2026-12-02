import { ApiError } from "@/lib/api/client";

export function LoadingBlock({ label = "Loading…" }: { label?: string }) {
  return (
    <p role="status" className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
      {label}
    </p>
  );
}

export function ErrorBlock({ error }: { error: unknown }) {
  const message = error instanceof ApiError ? error.message : "Something went wrong.";
  return (
    <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-destructive">
      {message}
    </p>
  );
}

export function EmptyBlock({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-lg border border-dashed border-border p-6 text-center text-muted-foreground">
      {children}
    </p>
  );
}
