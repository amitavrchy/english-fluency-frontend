"use client";

import { Crown, Lock, X } from "lucide-react";
import Link from "next/link";
import { useAuth } from "@/providers/auth-provider";

export function LockedBadge({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-marigold-wash px-2.5 py-0.5 text-xs font-semibold text-ink">
      <Lock className="size-3" aria-hidden />
      {compact ? "Pro" : "Pro · ৳100/mo"}
    </span>
  );
}

export function ProUnlockCard({
  title,
  message,
}: {
  title?: string;
  message?: string;
}) {
  const { user } = useAuth();
  return (
    <div className="sheet border-2 border-marigold/60 p-6 sm:p-8">
      <div className="flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-full bg-marigold text-on-marigold">
          <Lock className="size-5" aria-hidden />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold uppercase tracking-wide text-ink-soft">Pro Membership</p>
          <h2 className="matra mt-1 text-h2">{title ?? "Unlock all 100% of Bolo"}</h2>
          <p className="mt-2 text-ink-soft">
            {message ??
              "প্রথম ৩০% কন্টেন্ট সবার জন্য ফ্রি। বাকি ৭০% আনলক করতে লগইন করে বিকাশে মাত্র ১০০ টাকা/মাস পেমেন্ট করুন।"}
          </p>
          <p className="mt-1 text-sm text-ink-soft">
            First 30% of every section is free without login. Unlock all remaining content for ৳100/month via bKash.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            {user ? (
              <Link href="/pricing" className="btn btn-marigold">
                <Crown className="size-4" aria-hidden />
                Upgrade to Pro (৳100/mo)
              </Link>
            ) : (
              <>
                <Link href="/login?next=/pricing" className="btn btn-ink">
                  Log in to Upgrade
                </Link>
                <Link href="/signup?next=/pricing" className="btn btn-marigold">
                  Create Account &amp; Pay ৳100
                </Link>
              </>
            )}
            <Link href="/pricing" className="btn btn-quiet">
              View Plans
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export function UpgradeModal() {
  const { upgradeModalTitle, closeUpgradeModal, user } = useAuth();
  if (!upgradeModalTitle) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
      className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4 backdrop-blur-xs"
      onClick={closeUpgradeModal}
    >
      <div
        className="sheet relative w-full max-w-md p-6 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeUpgradeModal}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full p-1.5 text-ink-soft hover:bg-mist/60 hover:text-ink"
        >
          <X className="size-5" aria-hidden />
        </button>

        <span className="inline-flex items-center gap-1.5 rounded-full bg-marigold-wash px-3 py-1 text-xs font-semibold text-ink">
          <Lock className="size-3.5" aria-hidden />
          Pro Content Locked
        </span>

        <h2 id="upgrade-modal-title" className="matra mt-3 text-h2">
          {upgradeModalTitle}
        </h2>
        <p className="mt-2 text-sm text-ink-soft">
          প্রথম ৩০% কন্টেন্ট লগইন ছাড়াই ফ্রি। বাকি ৭০% আনলক করতে লগইন করে বিকাশে মাসে মাত্র{" "}
          <strong className="text-ink">১০০ টাকা</strong> পেমেন্ট করে TrxID দিন। অ্যাডমিন অ্যাপ্রুভ করলেই সাথে সাথে প্রো চালু হয়ে যাবে।
        </p>
        <p className="mt-2 text-sm text-ink-soft">
          Unlock 100% of stories, IELTS words, practice calls, Say It phrases, missions, grammar &amp; speaking for{" "}
          <strong className="text-ink">৳100/month</strong> via bKash.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          {user ? (
            <Link href="/pricing" onClick={closeUpgradeModal} className="btn btn-marigold w-full justify-center">
              <Crown className="size-4" aria-hidden />
              Pay ৳100 with bKash
            </Link>
          ) : (
            <>
              <Link href="/signup?next=/pricing" onClick={closeUpgradeModal} className="btn btn-marigold w-full justify-center">
                Sign up &amp; Upgrade (৳100/mo)
              </Link>
              <Link href="/login?next=/pricing" onClick={closeUpgradeModal} className="btn btn-ink w-full justify-center">
                Log in
              </Link>
            </>
          )}
          <button type="button" onClick={closeUpgradeModal} className="btn btn-quiet w-full justify-center">
            Continue with Free 30%
          </button>
        </div>
      </div>
    </div>
  );
}
