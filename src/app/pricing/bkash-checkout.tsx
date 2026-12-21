"use client";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, CheckCircle2, Clock, Copy, Crown, XCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ApiError } from "@/lib/api/client";
import { getBillingPlans, getMyPayments, submitBkashPayment } from "@/lib/api/endpoints";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

export function BkashCheckout() {
  const queryClient = useQueryClient();
  const { user, isPro, refresh } = useAuth();
  const [trxId, setTrxId] = useState("");
  const [senderPhone, setSenderPhone] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [copied, setCopied] = useState(false);

  const plansQuery = useQuery({
    queryKey: ["billing-plans"],
    queryFn: getBillingPlans,
  });

  const myPaymentsQuery = useQuery({
    queryKey: ["my-payments", user?.id],
    queryFn: getMyPayments,
    enabled: Boolean(user),
  });

  const bkash = plansQuery.data?.bkash;
  const priceBdt = bkash?.amountBdt ?? 100;
  const bkashNumber = bkash?.number ?? "";
  const accountType = bkash?.accountType ?? "Personal";

  async function copyNumber() {
    try {
      await navigator.clipboard.writeText(bkashNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setSuccessMsg("");
    const cleaned = trxId.trim();
    if (cleaned.length < 4) {
      setError("Please enter a valid bKash Transaction ID (TrxID).");
      return;
    }
    setSubmitting(true);
    try {
      await submitBkashPayment({
        transactionId: cleaned,
        senderPhone: senderPhone.trim() || undefined,
      });
      setTrxId("");
      setSenderPhone("");
      setSuccessMsg("Payment submitted! Admin will verify your TrxID and activate Pro shortly.");
      await queryClient.invalidateQueries({ queryKey: ["my-payments"] });
      void refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not submit payment. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const membership = myPaymentsQuery.data?.membership;
  const payments = myPaymentsQuery.data?.payments ?? [];

  return (
    <div className="mt-6 space-y-6">
      <ul className="grid gap-4 md:grid-cols-2">
        <li className="sheet flex flex-col p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-h3">Free</h2>
            {!isPro ? <span className="rounded-full bg-mist px-2.5 py-0.5 text-xs font-semibold">Current</span> : null}
          </div>
          <p className="mt-3">
            <span className="text-[2.75rem] font-extrabold leading-none" style={{ fontVariationSettings: '"wdth" 80' }}>
              ৳0
            </span>
            <span className="ml-2 text-ink-soft">forever</span>
          </p>
          <p className="mt-2 text-ink-soft">First 30% of every section free. No login required.</p>
          <ul className="mt-5 flex-1 space-y-2 text-sm">
            <li className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden />
              First 30% of all stories, words, missions &amp; practice calls
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden />
              First 30% of Say It, Red Pen, Speaking &amp; Grammar
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-leaf" aria-hidden />
              Vocabulary placement test
            </li>
          </ul>
        </li>

        <li className="flex flex-col rounded-sheet bg-ink p-6 text-paper dark:bg-sheet dark:text-ink dark:shadow-[inset_0_0_0_2px_var(--marigold)]">
          <div className="flex items-center justify-between">
            <h2 className="text-h3 flex items-center gap-2">
              <Crown className="size-5 text-marigold" aria-hidden />
              Pro Monthly
            </h2>
            {isPro ? (
              <span className="rounded-full bg-marigold px-2.5 py-0.5 text-xs font-bold text-on-marigold">ACTIVE</span>
            ) : null}
          </div>
          <p className="mt-3">
            <span className="text-[2.75rem] font-extrabold leading-none" style={{ fontVariationSettings: '"wdth" 80' }}>
              ৳{priceBdt}
            </span>
            <span className="ml-2 opacity-75">per month</span>
          </p>
          <p className="mt-2 opacity-85">100% of all content unlocked for 30 days. Manual bKash payment.</p>
          <ul className="mt-5 flex-1 space-y-2 text-sm">
            <li className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-marigold" aria-hidden />
              Unlock remaining 70% across every section
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-marigold" aria-hidden />
              All stories, IELTS words, missions, rehearsals &amp; C1/C2 phrases
            </li>
            <li className="flex gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-marigold" aria-hidden />
              Pay with bKash Send Money &amp; submit TrxID — no card needed
            </li>
          </ul>
        </li>
      </ul>

      {user && isPro ? (
        <div className="sheet border-2 border-leaf/50 p-5">
          <p className="flex items-center gap-2 font-semibold text-leaf">
            <CheckCircle2 className="size-5" aria-hidden />
            Your Pro membership is active!
          </p>
          {membership?.expiresAt || user.membershipExpiresAt ? (
            <p className="mt-1 text-sm text-ink-soft">
              Valid until{" "}
              <strong className="text-ink">
                {new Date(membership?.expiresAt ?? user.membershipExpiresAt!).toLocaleDateString("en-GB", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })}
              </strong>
              . You can submit another bKash payment below anytime to extend by 30 more days.
            </p>
          ) : (
            <p className="mt-1 text-sm text-ink-soft">You have full 100% access to all content.</p>
          )}
        </div>
      ) : null}

      <section className="sheet p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-ink-soft">Manual bKash Payment</p>
            <h2 className="matra mt-1 text-h2">Pay ৳{priceBdt} with bKash</h2>
          </div>
          <span className="rounded-full bg-marigold-wash px-3 py-1 text-sm font-bold text-ink">
            bKash {accountType}
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-control bg-paper p-4 shadow-[inset_0_0_0_1.5px_var(--mist)]">
          <div>
            <p className="text-xs font-semibold text-ink-soft">bKash Number ({accountType})</p>
            <p className="mt-0.5 font-mono text-xl font-bold tracking-wider">
              {plansQuery.isPending ? "Loading…" : plansQuery.isError || !bkashNumber ? "Unavailable — reload" : bkashNumber}
            </p>
          </div>
          <button type="button" onClick={copyNumber} disabled={!bkashNumber} className="btn btn-quiet text-sm">
            {copied ? <Check className="size-4 text-leaf" aria-hidden /> : <Copy className="size-4" aria-hidden />}
            {copied ? "Copied!" : "Copy number"}
          </button>
        </div>

        <ol className="mt-4 space-y-1.5 text-sm text-ink-soft">
          <li>
            <strong className="text-ink">1.</strong> bKash অ্যাপ থেকে উপরের নম্বরে <strong className="text-ink">৳{priceBdt} Send Money</strong> করুন। (Send Money ৳{priceBdt} to the bKash number above.)
          </li>
          <li>
            <strong className="text-ink">2.</strong> পেমেন্ট শেষে bKash <strong className="text-ink">Transaction ID (TrxID)</strong> কপি করে নিচে দিন। (Enter your TrxID below.)
          </li>
          <li>
            <strong className="text-ink">3.</strong> অ্যাডমিন যাচাই করে অ্যাপ্রুভ করলেই আপনার <strong className="text-ink">Pro মেম্বারশিপ ৩০ দিনের জন্য চালু</strong> হয়ে যাবে।
          </li>
        </ol>

        {!user ? (
          <div className="mt-6 rounded-control bg-marigold-wash/60 p-4">
            <p className="font-semibold">Log in or create an account to submit your bKash TrxID</p>
            <p className="mt-1 text-sm text-ink-soft">
              We link your Pro membership to your account so you stay unlocked on any device.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link href="/login?next=/pricing" className="btn btn-ink">
                Log in
              </Link>
              <Link href="/signup?next=/pricing" className="btn btn-marigold">
                Create Account
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold">bKash Transaction ID (TrxID) *</span>
                <input
                  type="text"
                  required
                  value={trxId}
                  onChange={(e) => setTrxId(e.target.value)}
                  placeholder="e.g. 9G8H7K6L5M"
                  className="mt-1 block min-h-12 w-full rounded-control bg-paper px-4 font-mono uppercase shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold">Your bKash Phone (optional)</span>
                <input
                  type="tel"
                  value={senderPhone}
                  onChange={(e) => setSenderPhone(e.target.value)}
                  placeholder="01XXXXXXXXX"
                  className="mt-1 block min-h-12 w-full rounded-control bg-paper px-4 shadow-[inset_0_0_0_1.5px_var(--mist)] outline-none focus:shadow-[inset_0_0_0_2px_var(--ink)]"
                />
              </label>
            </div>
            {error ? (
              <p role="alert" className="rounded-control bg-redpen-wash px-3 py-2 text-sm text-redpen">
                {error}
              </p>
            ) : null}
            {successMsg ? (
              <p role="status" className="rounded-control bg-leaf/15 px-3 py-2 text-sm font-semibold text-leaf">
                {successMsg}
              </p>
            ) : null}
            <button type="submit" disabled={submitting} className="btn btn-marigold">
              {submitting ? "Submitting…" : `Submit bKash Payment (৳${priceBdt})`}
            </button>
          </form>
        )}
      </section>

      {user && payments.length > 0 ? (
        <section className="sheet p-6">
          <h3 className="text-h3">Your Payment Requests</h3>
          <ul className="mt-4 divide-y divide-mist">
            {payments.map((p) => (
              <li key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm">
                <div>
                  <p className="font-mono font-bold">{p.transactionId}</p>
                  <p className="text-xs text-ink-soft">
                    ৳{p.amountBdt} · {new Date(p.createdAt).toLocaleString("en-GB")}
                    {p.senderPhone ? ` · From ${p.senderPhone}` : ""}
                  </p>
                  {p.adminNote ? <p className="mt-1 text-xs text-redpen">Note: {p.adminNote}</p> : null}
                </div>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold",
                    p.status === "APPROVED" && "bg-leaf/15 text-leaf",
                    p.status === "PENDING" && "bg-marigold-wash text-ink",
                    p.status === "REJECTED" && "bg-redpen-wash text-redpen",
                  )}
                >
                  {p.status === "APPROVED" ? <CheckCircle2 className="size-3.5" aria-hidden /> : null}
                  {p.status === "PENDING" ? <Clock className="size-3.5" aria-hidden /> : null}
                  {p.status === "REJECTED" ? <XCircle className="size-3.5" aria-hidden /> : null}
                  {p.status}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
