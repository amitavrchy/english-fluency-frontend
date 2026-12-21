"use client";

import { BookOpen, BookOpenText, CalendarCheck, Crown, Ellipsis, LogIn, LogOut, MessageSquareQuote, PhoneCall, Shield } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { PHONE_TABS, primaryNav, secondaryNav, siteConfig } from "@/config/site";
import { currentStreak, dayKey, toBanglaDigits } from "@/lib/learner/logic";
import { useLearner } from "@/lib/learner/store";
import { cn } from "@/lib/utils";
import { useAuth } from "@/providers/auth-provider";

const icons: Record<string, typeof BookOpen> = {
  "/today": CalendarCheck,
  "/say": MessageSquareQuote,
  "/rehearse": PhoneCall,
  "/vocabulary": BookOpen,
  "/stories": BookOpenText,
};

const isActive = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

function Wordmark() {
  return (
    <Link href="/today" className="group inline-flex items-baseline gap-2 leading-none" aria-label={`${siteConfig.name} home`}>
      <span className="matra text-[1.6rem] font-bold" style={{ fontVariationSettings: '"wdth" 80' }}>
        {siteConfig.bnName}
      </span>
      <span className="text-sm font-semibold text-ink-soft">{siteConfig.name}</span>
    </Link>
  );
}

function Streak() {
  const { activity } = useLearner();
  const streak = currentStreak(activity, dayKey());
  return (
    <Link
      href="/progress"
      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold hover:bg-mist/60"
      aria-label={`${streak} day streak. Open progress.`}
    >
      <span aria-hidden className={cn("size-2.5 rounded-full", streak > 0 ? "bg-marigold" : "bg-mist")} />
      {toBanglaDigits(streak)} দিন
    </Link>
  );
}

function AccountSidebarCard() {
  const { user, isPro, isAdmin, logout } = useAuth();
  if (!user) {
    return (
      <div className="space-y-2 border-t border-mist pt-4">
        <Link href="/pricing" className="btn btn-marigold w-full justify-center text-sm">
          <Crown className="size-4" aria-hidden />
          Pro · ৳100/mo
        </Link>
        <Link href="/login" className="flex items-center justify-center gap-2 rounded-control px-3 py-2 text-sm font-semibold hover:bg-mist/60">
          <LogIn className="size-4" aria-hidden />
          Log in / Sign up
        </Link>
      </div>
    );
  }
  return (
    <div className="space-y-2 border-t border-mist pt-4">
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{user.name}</p>
          <p className="truncate text-xs text-ink-soft">{user.email}</p>
        </div>
        {isPro ? (
          <span className="shrink-0 rounded-full bg-marigold px-2 py-0.5 text-[0.7rem] font-bold text-on-marigold">PRO</span>
        ) : (
          <Link href="/pricing" className="shrink-0 rounded-full bg-mist px-2 py-0.5 text-[0.7rem] font-bold text-ink hover:bg-marigold">
            FREE
          </Link>
        )}
      </div>
      {!isPro ? (
        <Link href="/pricing" className="btn btn-marigold w-full justify-center text-xs">
          <Crown className="size-3.5" aria-hidden />
          Upgrade (৳100/mo)
        </Link>
      ) : null}
      <div className="flex items-center gap-1">
        {isAdmin ? (
          <Link href="/admin" className="flex flex-1 items-center justify-center gap-1 rounded-control px-2 py-1.5 text-xs font-semibold hover:bg-mist/60">
            <Shield className="size-3.5" aria-hidden />
            Admin
          </Link>
        ) : null}
        <button
          type="button"
          onClick={logout}
          className="flex flex-1 items-center justify-center gap-1 rounded-control px-2 py-1.5 text-xs font-semibold text-ink-soft hover:bg-mist/60 hover:text-ink"
        >
          <LogOut className="size-3.5" aria-hidden />
          Sign out
        </button>
      </div>
    </div>
  );
}

function MobileAuthPill() {
  const { user, isPro } = useAuth();
  if (!user) {
    return (
      <Link href="/login" className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-paper">
        Log in
      </Link>
    );
  }
  return (
    <Link
      href="/pricing"
      className={cn(
        "rounded-full px-2.5 py-1 text-xs font-bold",
        isPro ? "bg-marigold text-on-marigold" : "bg-mist text-ink",
      )}
    >
      {isPro ? "PRO" : "FREE"}
    </Link>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  // The landing page and the admin panel have their own full-page layouts.
  if (pathname === "/" || pathname.startsWith("/admin")) return <>{children}</>;
  const inCall = /^\/rehearse\/.+/.test(pathname) || pathname === "/jam" || pathname === "/review";

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[15rem_1fr]">
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 btn btn-ink">
        Skip to content
      </a>

      {/* Desktop rail */}
      <aside className="sticky top-0 hidden h-dvh flex-col gap-6 overflow-y-auto border-r border-mist px-6 py-7 lg:flex">
        <Wordmark />
        <nav aria-label="Main" className="flex flex-col gap-1">
          {primaryNav.map((item) => {
            const Icon = icons[item.href];
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-control px-3 py-2.5 font-semibold motion-safe:transition-all motion-safe:duration-200 motion-safe:active:scale-[0.97]",
                  active ? "bg-ink text-paper" : "hover:bg-mist/60",
                )}
              >
                <Icon className="size-[1.15rem]" aria-hidden />
                <span>{item.label}</span>
                <span className={cn("ml-auto text-sm font-normal", active ? "opacity-75" : "text-ink-soft")}>{item.bn}</span>
              </Link>
            );
          })}
        </nav>
        <nav aria-label="More" className="flex flex-col gap-0.5 border-t border-mist pt-5 text-[0.95rem]">
          {secondaryNav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn("rounded-md px-3 py-1.5 motion-safe:transition-all motion-safe:duration-200 motion-safe:active:scale-[0.97]", active ? "font-semibold text-ink" : "text-ink-soft hover:text-ink")}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-3">
          <Streak />
          <AccountSidebarCard />
        </div>
      </aside>

      <div className="flex min-h-dvh min-w-0 flex-col">
        {/* Phone top bar */}
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between border-b border-mist bg-paper/90 px-4 backdrop-blur lg:hidden">
          <Wordmark />
          <div className="flex items-center gap-2">
            <Streak />
            <MobileAuthPill />
          </div>
        </header>

        <main key={pathname} id="main" className={cn("app-enter mx-auto w-full max-w-3xl lg:w-[min(80vw,100%)] lg:max-w-full flex-1 px-4 pt-7 sm:px-6 lg:px-6 lg:pt-12", inCall ? "pb-10" : "pb-28 lg:pb-16")}>
          {children}
        </main>

        {/* Phone bottom bar */}
        {!inCall ? (
          <nav
            aria-label="Main"
            className="fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-mist bg-sheet pb-[env(safe-area-inset-bottom)] lg:hidden"
          >
            {[...primaryNav.slice(0, PHONE_TABS), { href: "/more", label: "More", bn: "আরও" }].map((item) => {
              const Icon = icons[item.href] ?? Ellipsis;
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex flex-col items-center gap-0.5 pb-2 pt-2.5 text-[0.72rem] font-semibold motion-safe:transition-transform motion-safe:duration-150 motion-safe:active:scale-95",
                    active ? "text-ink" : "text-ink-soft",
                  )}
                >
                  <span className={cn("grid h-7 w-12 place-items-center rounded-full motion-safe:transition-[background-color,color,transform] motion-safe:duration-300", active && "bg-marigold text-on-marigold motion-safe:scale-105")}>
                    <Icon className="size-[1.15rem]" aria-hidden />
                  </span>
                  {item.label}
                </Link>
              );
            })}
          </nav>
        ) : null}
      </div>
    </div>
  );
}
