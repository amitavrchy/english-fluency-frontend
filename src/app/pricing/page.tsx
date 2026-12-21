import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { BkashCheckout } from "./bkash-checkout";

export const metadata: Metadata = { title: "Plans" };

export default function PricingPage() {
  return (
    <div>
      <PageHeader
        title="Plans"
        bn="প্ল্যান"
        description="First 30% of every section is free without login. Unlock 100% of all content for ৳100/month via bKash."
      />
      <BkashCheckout />
    </div>
  );
}
