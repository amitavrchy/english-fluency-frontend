"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/providers/auth-provider";

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/today";
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await login(email.trim(), password);
      if (user.role === "ADMIN" && next === "/today") {
        router.push("/admin");
      } else {
        router.push(next.startsWith("/") ? next : "/today");
      }
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md">
      <PageHeader
        title="Log in"
        bn="লগইন"
        description="Sign in to access your Pro membership or submit a bKash payment. First 30% of all content is free without login."
      />
      <form onSubmit={onSubmit} className="sheet space-y-4 p-6">
        <label className="block">
          <span className="text-sm font-semibold">Email</span>
          <input
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 block min-h-12 w-full rounded-control bg-paper px-4 shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
          />
        </label>
        <label className="block">
          <span className="text-sm font-semibold">Password</span>
          <input
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block min-h-12 w-full rounded-control bg-paper px-4 shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
          />
        </label>
        {error ? (
          <p role="alert" className="rounded-control bg-redpen-wash px-3 py-2 text-sm text-redpen">
            {error}
          </p>
        ) : null}
        <button type="submit" disabled={submitting} className="btn btn-ink w-full justify-center">
          {submitting ? "Signing in…" : "Log in"}
        </button>
      </form>
      <p className="mt-4 text-sm text-ink-soft">
        Don&apos;t have an account?{" "}
        <Link href={`/signup?next=${encodeURIComponent(next)}`} className="font-semibold text-ink underline">
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<p className="text-ink-soft">Loading…</p>}>
      <LoginForm />
    </Suspense>
  );
}
