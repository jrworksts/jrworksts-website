/*
 * useFadeUp Shared scroll-triggered fade-up animation hook
 * Works for elements already in viewport on load AND those that scroll into view.
 */

import { useEffect, useRef } from "react";

export function useFadeUp() {
 const ref = useRef<HTMLDivElement>(null);

 useEffect(() => {
 const el = ref.current;
 if (!el) return;

 // Immediately reveal any .fade-up elements already in the viewport
 const revealSection = (section: Element) => {
 const items = section.querySelectorAll(".fade-up");
 items.forEach((item, i) => {
 setTimeout(() => item.classList.add("visible"), i * 80);
 });
 };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        if (entry.target.classList.contains("fade-up")) {
          entry.target.classList.add("visible");
        } else {
          revealSection(entry.target);
        }
        observer.unobserve(entry.target);
      });
    },
    { threshold: 0.05, rootMargin: "0px 0px -30px 0px" }
  );

  const sections = Array.from(el.querySelectorAll(".fade-section"));
  const standaloneItems = Array.from(el.querySelectorAll(".fade-up")).filter((item) => !item.closest(".fade-section"));
  const revealTargets = [...sections, ...standaloneItems];
  revealTargets.forEach((target) => observer.observe(target));

  // Immediately check visible sections and standalone items because IntersectionObserver fires asynchronously.
  setTimeout(() => {
    revealTargets.forEach((target) => {
      const rect = target.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        if (target.classList.contains("fade-up")) {
          target.classList.add("visible");
        } else {
          revealSection(target);
        }
        observer.unobserve(target);
      }
    });
  }, 50);

 return () => observer.disconnect();
 }, []);

 return ref;
}
