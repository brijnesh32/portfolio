"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const header = bar.closest("header");
    const hero = document.getElementById("workshop");
    const heroVisibility = new IntersectionObserver(([entry]) => {
      header?.toggleAttribute("data-scrolled", !entry.isIntersecting);
    }, { rootMargin: `-${header?.offsetHeight ?? 0}px 0px 0px 0px` });
    if (hero) heroVisibility.observe(hero);

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();

    media.add("(prefers-reduced-motion: no-preference)", () => {
      const progress = gsap.to(bar, {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { start: 0, end: "max", scrub: true },
      });

      const pageSize = new ResizeObserver(() => progress.scrollTrigger?.refresh());
      pageSize.observe(document.body);

      return () => pageSize.disconnect();
    });

    return () => {
      heroVisibility.disconnect();
      header?.removeAttribute("data-scrolled");
      media.revert();
    };
  }, []);

  return <div className="scroll-progress" ref={barRef} aria-hidden="true" />;
}
