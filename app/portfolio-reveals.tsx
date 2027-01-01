"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function PortfolioReveals() {
  useEffect(() => {
    const content = document.getElementById("portfolio-content");
    if (!content) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", (context) => {
      const headings = content.querySelectorAll<HTMLElement>("[data-reveal-heading]");
      const panels = Array.from(content.querySelectorAll<HTMLElement>("[data-reveal-panel]"));
      const journey = content.querySelector<HTMLElement>("[data-journey]");
      const journeyFill = journey?.querySelector<HTMLElement>(".journey-fill");
      const reveal = { y: 0, opacity: 1, duration: 0.62, ease: "power3.out" };

      headings.forEach((heading) => {
        gsap.fromTo(heading, { y: 24, opacity: 0 }, {
          ...reveal,
          scrollTrigger: { trigger: heading, start: "top 90%", once: true },
        });
      });

      gsap.set(panels, { y: 24, opacity: 0 });
      ScrollTrigger.batch(panels, {
        start: "top 90%",
        once: true,
        onEnter: (visiblePanels) => {
          context.add(() => gsap.to(visiblePanels, { ...reveal, stagger: 0.08 }));
        },
      });

      if (journey && journeyFill) {
        gsap.to(journeyFill, {
          scaleY: 1,
          ease: "none",
          scrollTrigger: {
            trigger: journey,
            start: "top 70%",
            end: "bottom 70%",
            scrub: 0.6,
          },
        });
      }
    });

    return () => media.revert();
  }, []);

  return null;
}
