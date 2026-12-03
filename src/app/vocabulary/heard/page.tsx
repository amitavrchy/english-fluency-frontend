import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingBlock } from "@/components/query-state";
import { HeardForm } from "./heard-form";

export const metadata: Metadata = { title: "I heard a word" };

export default function HeardPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <HeardForm />
    </Suspense>
  );
}
