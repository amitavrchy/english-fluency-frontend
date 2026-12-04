"use client";

import Link from "next/link";
import { useHydrated, useLearner } from "@/lib/learner/store";

/** Returning learners go straight to today's plan; new visitors start by choosing a mission. */
export function ContinueLink({ fallbackHref, fallbackLabel }: { fallbackHref: string; fallbackLabel: string }) {
  const hydrated = useHydrated();
  const state = useLearner();
  const returning = hydrated && !!state.mission;
  return (
    <Link href={returning ? "/today" : fallbackHref} className="btn btn-ink">
      {returning ? "Open today’s plan" : fallbackLabel}
    </Link>
  );
}
