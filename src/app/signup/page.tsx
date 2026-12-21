"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { PageHeader } from "@/components/page-header";
import { ApiError } from "@/lib/api/client";
import { useAuth } from "@/providers/auth-provider";

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/pricing";
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setSubmitting(true);
    try {
      await register(name.trim(), email.trim(), password);
      router.push(next.startsWith("/") ? next : "/pricing");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="max-w-md">
      <PageHeader
        title="Create account"
        bn="অ্যাকাউন্ট খুলুন"
        description="Sign up to upgrade to Pro (৳100/month via bKash) and unlock 100% of all lessons."
      />
      <form onSubmit={onSubmit} className="sheet space-y-4 p-6">
        <label className="block">
          <span className="text-sm font-semibold">Full name</span>
          <input
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="mt-1 block min-h-12 w-full rounded-control bg-paper px-4 shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
          />
        </label>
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
            minLength={6}
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className="mt-1 block min-h-12 w-full rounded-control bg-paper px-4 shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
          />
        </label>
        {error ? (
          <p role="alert" className="rounded-control bg-redpen-wash px-3 py-2 text-sm text-redpen">
            {error}
          </p>
        ) : null}
        <button type="submit" disabled={submitting} className="btn btn-marigold w-full justify-center">
          {submitting ? "Creating account…" : "Create account"}
        </button>
      </form>
      <p className="mt-4 text-sm text-ink-soft">
        Already have an account?{" "}
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-ink underline">
          Log in
        </Link>
      </p>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<p className="text-ink-soft">Loading…</p>}>
      <SignupForm />
    </Suspense>
  );
}
