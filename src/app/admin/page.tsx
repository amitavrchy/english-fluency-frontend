import type { Metadata } from "next";
import { Suspense } from "react";
import { AdminApp } from "./admin-app";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };

export default function AdminPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading…</p>}>
      <AdminApp />
    </Suspense>
  );
}
