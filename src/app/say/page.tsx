import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingBlock } from "@/components/query-state";
import { PhraseFinder } from "./phrase-finder";

export const metadata: Metadata = { title: "Say it" };

export default function SayPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <PhraseFinder />
    </Suspense>
  );
}
