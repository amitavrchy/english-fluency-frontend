import { Check } from "lucide-react";
import type { Metadata } from "next";
import { PageHeader } from "@/components/page-header";
import { paymentMethods, plans } from "@/config/plans";
import { cn } from "@/lib/utils";
import { ProCode } from "./pro-code";

export const metadata: Metadata = { title: "Plans" };

export default function PricingPage() {
  return (
    <div>
      <PageHeader
        title="Plans"
        bn="প্ল্যান"
        description={`Everything is free. Pay only if you want an AI coach to review your practice interviews. Pay with ${paymentMethods.join(", ").replace(/, ([^,]*)$/, " or $1")}.`}
      />
      <ul className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => {
          const featured = plan.id === "pro";
          return (
            <li
              key={plan.id}
              className={cn(
                "flex flex-col rounded-sheet p-6",
                featured ? "bg-ink text-paper dark:bg-sheet dark:text-ink dark:shadow-[inset_0_0_0_2px_var(--marigold)]" : "sheet",
              )}
            >
              <h2 className="text-h3">{plan.name}</h2>
              <p className="mt-3">
                <span className="text-[2.75rem] font-extrabold leading-none" style={{ fontVariationSettings: '"wdth" 80' }}>
                  {plan.price}
                </span>
                <span className="ml-2 opacity-75">{plan.period}</span>
              </p>
              <p className="mt-2 opacity-85">{plan.summary}</p>
              <ul className="mt-5 flex-1 space-y-2">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex gap-2">
                    <Check className={cn("mt-1 size-4 shrink-0", featured ? "text-marigold" : "text-leaf")} aria-hidden />
                    {feature}
                  </li>
                ))}
              </ul>
              {plan.id === "free" ? (
                <p className="mt-6 font-semibold opacity-75">Your current plan</p>
              ) : (
                <button type="button" disabled className={cn("btn mt-6", featured ? "btn-marigold" : "btn-quiet")}>
                  Coming soon
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <ProCode />
    </div>
  );
}
