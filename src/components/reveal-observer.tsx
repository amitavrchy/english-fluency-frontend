"use client";

import { useEffect } from "react";

/** Animate elements as they enter, without hiding content before JavaScript runs. */
export function RevealObserver() {
  useEffect(() => {
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    const elements = document.querySelectorAll(".landing-reveal");
    // Do not hide elements already on screen while the observer starts up.
    elements.forEach((element) => {
      if (element.getBoundingClientRect().top < window.innerHeight) element.classList.add("reveal-visible");
    });
    root.classList.add("js-reveal");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("reveal-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });
    elements.forEach((element) => observer.observe(element));
    const fallback = window.setTimeout(() => elements.forEach((element) => element.classList.add("reveal-visible")), 4000);
    return () => { window.clearTimeout(fallback); observer.disconnect(); root.classList.remove("js-reveal"); };

  }, []);
  return null;
}
