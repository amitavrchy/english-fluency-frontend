import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { PHONE_TABS, primaryNav, secondaryNav } from "@/config/site";

export const metadata: Metadata = { title: "More" };

export default function MorePage() {
  return (
    <div>
      <PageHeader title="More" bn="আরও" />
      <ul className="divide-y divide-mist border-y border-mist">
        {[...primaryNav.slice(PHONE_TABS).map((item) => ({ ...item, blurb: "Practice calls with a scripted partner" })), ...secondaryNav].map((item) => (
          <li key={item.href}>
            <Link href={item.href} className="-mx-3 flex items-baseline gap-3 rounded-control px-3 py-4 hover:bg-mist/40">
              <span className="min-w-0 flex-1">
                <span className="block text-h3">{item.label}</span>
                <span className="block text-ink-soft">{item.blurb}</span>
              </span>
              <span className="shrink-0 text-ink-soft">{item.bn}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
