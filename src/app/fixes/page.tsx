import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingBlock } from "@/components/query-state";
import { RedPen } from "./red-pen";

export const metadata: Metadata = { title: "Red pen" };

export default function FixesPage() {
  return (
    <Suspense fallback={<LoadingBlock />}>
      <RedPen />
    </Suspense>
  );
}
