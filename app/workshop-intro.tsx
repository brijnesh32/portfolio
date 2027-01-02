"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { profile } from "./profile";
import { publicAsset } from "./public-asset";

export function WorkshopIntro({ resumeHref }: { resumeHref?: string }) {
  const introRef = useRef<HTMLElement>(null);
  const artRef = useRef<HTMLDivElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const fadeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const intro = introRef.current;
    const art = artRef.current;
    const copy = copyRef.current;
    const fade = fadeRef.current;
    if (!intro || !art || !copy || !fade) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: intro,
          start: "top top",
          end: "+=100%",
          pin: true,
          scrub: 0.6,
        },
      })
        .to(art, { scale: 4.4, duration: 1 }, 0)
        .to(copy, { autoAlpha: 0, y: -24, duration: 0.24 }, 0.04)
        .to(fade, { opacity: 1, duration: 0.35 }, 0.65);
    });

    return () => media.revert();
  }, []);

  return (
    <section className="intro" id="workshop" ref={introRef} aria-labelledby="intro-title">
      <div className="intro-visual" aria-hidden="true">
        <div className="intro-art" ref={artRef}>
          <Image
            src={publicAsset("/workshop.webp")}
            alt=""
            fill
            unoptimized
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
          />
        </div>
      </div>
      <div className="intro-fade" ref={fadeRef} aria-hidden="true" />
      <div className="intro-inner container" ref={copyRef}>
        <div className="intro-copy">
          <p className="label">The adventure begins</p>
          <h1 id="intro-title">
            <span className="intro-first-name">{profile.firstName}</span>{" "}
            <span className="intro-last-name">
              {profile.otherNames}<span className="hero-dot" aria-hidden="true" />
            </span>
          </h1>
          <p className="intro-description">{profile.lede}</p>
          <div className="hero-actions">
            <a className="button" href={resumeHref ?? "#about"} download={resumeHref ? true : undefined}>
              {resumeHref ? "Download résumé" : "Explore portfolio"}
            </a>
            <a className="button button-ghost" href={`mailto:${profile.email}`}>Email me</a>
          </div>
        </div>
      </div>
    </section>
  );
}
