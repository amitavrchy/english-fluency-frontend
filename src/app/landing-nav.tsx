"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { cn } from "@/lib/utils";

export interface NavAnchor {
  href: string;
  label: string;
}

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Landing header links. Clicking one smooth-scrolls to its section, plays a short
 * entrance highlight on that section, and slides an active pill under the link.
 * The pill also follows the section currently in view while scrolling.
 */
export function LandingNav({ links }: { links: NavAnchor[] }) {
  const [active, setActive] = useState<string | null>(null);
  const [pill, setPill] = useState<{ left: number; width: number } | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const linkRefs = useRef(new Map<string, HTMLAnchorElement>());
  const locked = useRef(false);
  const lockTimer = useRef<number | undefined>(undefined);

  // Follow the section in view.
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const sections = links
      .map((link) => document.getElementById(link.href.slice(1)))
      .filter((el): el is HTMLElement => !!el);
    const visible = new Map<string, number>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.set(entry.target.id, entry.intersectionRatio);
          else visible.delete(entry.target.id);
        }
        if (locked.current) return;
        let best: string | null = null;
        let bestTop = Infinity;
        for (const id of visible.keys()) {
          const top = Math.abs(document.getElementById(id)?.getBoundingClientRect().top ?? Infinity);
          if (top < bestTop) {
            bestTop = top;
            best = id;
          }
        }
        if (best) setActive("#" + best);
        else if (window.scrollY < 200) setActive(null);
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0, 0.1, 0.25, 0.5] },
    );
    sections.forEach((section) => observer.observe(section));
    return () => {
      observer.disconnect();
      window.clearTimeout(lockTimer.current);
    };
  }, [links]);

  // Place the sliding pill under the active link.
  useEffect(() => {
    const place = () => {
      const el = active ? linkRefs.current.get(active) : null;
      const list = listRef.current;
      if (!el || !list) {
        setPill(null);
        return;
      }
      const a = el.getBoundingClientRect();
      const b = list.getBoundingClientRect();
      setPill({ left: a.left - b.left, width: a.width });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [active]);

  const onClick = (event: MouseEvent<HTMLAnchorElement>, href: string) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const target = document.getElementById(href.slice(1));
    if (!target) return;
    event.preventDefault();
    const reduce = prefersReducedMotion();
    setActive(href);
    locked.current = true;
    window.clearTimeout(lockTimer.current);
    lockTimer.current = window.setTimeout(() => {
      locked.current = false;
    }, 1200);
    target.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
    try {
      history.replaceState(null, "", href);
    } catch {
      /* ignore */
    }
    target.classList.remove("nav-arrive");
    // Restart the animation if the same section is clicked twice.
    void target.offsetWidth;
    target.classList.add("nav-arrive");
    window.setTimeout(() => target.classList.remove("nav-arrive"), 1100);
  };

  return (
    <nav aria-label="Page" className="landing-nav-root hidden items-center text-sm font-semibold text-ink-soft md:flex">
      <div ref={listRef} className="relative flex items-center gap-1">
        <span
          aria-hidden
          className={cn(
            "pointer-events-none absolute inset-y-0 left-0 rounded-full bg-marigold-wash shadow-[inset_0_0_0_1px_color-mix(in_srgb,var(--marigold)_45%,transparent)] motion-safe:transition-[transform,width,opacity] motion-safe:duration-300 motion-safe:ease-[cubic-bezier(.2,.8,.2,1)]",
            pill ? "opacity-100" : "opacity-0",
          )}
          style={pill ? { transform: "translateX(" + pill.left + "px)", width: pill.width } : { width: 0 }}
        />
        {links.map((link) => {
          const isActive = active === link.href;
          return (
            <a
              key={link.href}
              href={link.href}
              ref={(el) => {
                if (el) linkRefs.current.set(link.href, el);
                else linkRefs.current.delete(link.href);
              }}
              aria-current={isActive ? "location" : undefined}
              onClick={(event) => onClick(event, link.href)}
              className={cn(
                "relative z-10 rounded-full px-3 py-1.5 motion-safe:transition-[color,transform,background-color] motion-safe:duration-200 hover:text-ink active:scale-95",
                isActive ? "text-ink" : "hover:bg-mist/60",
              )}
            >
              {link.label}
            </a>
          );
        })}
      </div>
    </nav>
  );
}
