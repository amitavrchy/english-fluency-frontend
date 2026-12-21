"use client";

import { useEffect, useRef } from "react";

export function AnimatedCount({ value }: { value: string | number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const element = ref.current;
    if (!element || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const text = String(value);
    const number = Number.parseInt(text, 10);
    if (!Number.isFinite(number)) return;
    let frame = 0;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min((now - start) / 1300, 1);
        element.textContent = `${Math.round(number * (1 - (1 - progress) ** 3))}${text.endsWith("+") ? "+" : ""}`;
        if (progress < 1) frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    });
    observer.observe(element);
    return () => { observer.disconnect(); cancelAnimationFrame(frame); element.textContent = text; };
  }, [value]);
  return <span ref={ref}>{value}</span>;
}
