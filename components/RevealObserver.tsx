"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Adds .is-visible to .reveal elements as they enter the viewport.
// Content stays visible without JavaScript and with reduced motion (see globals.css).
export default function RevealObserver() {
  const pathname = usePathname();
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal:not(.is-visible)"));
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-visible"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    els.forEach((el) => io.observe(el));

    // Pause the hero's looping animations while it is off screen (saves CPU and battery).
    const loops = Array.from(document.querySelectorAll<HTMLElement>(".tech-visual"));
    const pauser = new IntersectionObserver((entries) => entries.forEach((e) => e.target.classList.toggle("is-offscreen", !e.isIntersecting)));
    loops.forEach((el) => pauser.observe(el));
    return () => { io.disconnect(); pauser.disconnect(); };
  }, [pathname]);
  return null;
}
