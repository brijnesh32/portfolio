"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { preload } from "react-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createJourneyRenderer } from "./journey-motion";
import type { experience } from "./profile";
import { publicAsset } from "./public-asset";
import "./journey-motion.css";

type Internship = (typeof experience)[number];

const journeyPortraits = [
  { src: publicAsset("/journey-portraits.webp"), description: "Pixel-art avatar with a clean-shaven face" },
  { src: publicAsset("/journey-moustache.webp"), description: "The same pixel-art avatar with a thin moustache" },
  { src: publicAsset("/avatar.webp"), description: "The same pixel-art avatar with a moustache and beard" },
];

const journeyBackgrounds = ([
  "/journey-analytics.webp",
  "/journey-logistics.webp",
  "/journey-education.webp",
] as const).map(publicAsset);

function JourneyAvatar({ index }: { index: number }) {
  const portrait = journeyPortraits[index] ?? journeyPortraits[0];
  return (
    <div className="journey-avatar" role="img" aria-label={portrait.description}
      style={{ backgroundImage: `url("${portrait.src}")` }} />
  );
}

function InternshipDetails({ job }: { job: Internship }) {
  return (
    <>
      <ul className="tech-list" aria-label="Technologies">
        {job.stack.map((technology) => <li key={technology}>{technology}</li>)}
      </ul>
      <ul className="highlight-list" aria-label="Accomplishments">
        {job.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
      </ul>
    </>
  );
}

export function ExperienceJourney({ jobs, subtitle }: { jobs: Internship[]; subtitle: string }) {
  const journeyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<ScrollTrigger>(null);
  const [activeChapter, setActiveChapter] = useState<number | null>(null);
  const chapterCount = jobs.length;
  journeyBackgrounds.forEach((background) => preload(background, { as: "image" }));
  journeyPortraits.forEach(({ src }) => preload(src, { as: "image" }));

  useEffect(() => {
    const journey = journeyRef.current;
    const stage = stageRef.current;
    if (!journey || !stage || chapterCount === 0) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add({
      stageFits: "(min-width: 760px) and (min-height: 480px), (min-height: 620px)",
      reduce: "(prefers-reduced-motion: reduce)",
    }, ({ conditions }) => {
      if (!conditions?.stageFits) return;

      const reducedMotion = conditions.reduce;
      const frame = { progress: 0 };
      journey.dataset.motionReady = reducedMotion ? "reduced" : "full";
      const { draw, dispose } = createJourneyRenderer(stage, chapterCount, reducedMotion, setActiveChapter);
      draw(frame.progress);

      // The portrait frames lean toward the mouse.
      const tilt = (x: number, y: number) => gsap.to(stage, { "--tilt-x": x, "--tilt-y": y, duration: 0.6, ease: "power3.out", overwrite: "auto" });
      const lean = (event: PointerEvent) => {
        if (reducedMotion || event.pointerType !== "mouse") return;
        const box = stage.getBoundingClientRect();
        tilt(((event.clientX - box.left) / box.width) * 2 - 1, ((event.clientY - box.top) / box.height) * 2 - 1);
      };
      const settle = () => tilt(0, 0);
      stage.addEventListener("pointermove", lean);
      stage.addEventListener("pointerleave", settle);

      const animation = gsap.to(frame, {
        duration: 1,
        progress: 1,
        ease: "none",
        onUpdate: () => draw(frame.progress),
        scrollTrigger: {
          trigger: stage,
          start: () => `top ${getComputedStyle(stage).getPropertyValue("--header-height").trim()}`,
          end: () => `+=${Math.round(window.innerHeight * (chapterCount + 1) * (reducedMotion ? 1 : 1.8) - stage.offsetHeight)}`,
          pin: true,
          scrub: reducedMotion ? true : 0.24,
          anticipatePin: reducedMotion ? 0 : 1,
          refreshPriority: -1, // measured after the workshop pin above it has added its scroll space
        },
      });
      triggerRef.current = animation.scrollTrigger ?? null;

      return () => {
        dispose();
        stage.removeEventListener("pointermove", lean);
        stage.removeEventListener("pointerleave", settle);
        triggerRef.current = null;
        journey.removeAttribute("data-motion-ready");
        setActiveChapter(null);
      };
    });

    // The workshop pin adds scroll space after the browser handles a direct hash link.
    const anchorFrame = requestAnimationFrame(() => {
      const trigger = triggerRef.current;
      if (window.location.hash === "#experience" && trigger && trigger.scroll() < trigger.start) {
        trigger.scroll(trigger.start);
      }
    });

    return () => {
      cancelAnimationFrame(anchorFrame);
      media.revert();
    };
  }, [chapterCount]);

  function goToChapter(index: number) {
    const trigger = triggerRef.current;
    if (!trigger) return;

    const chapterProgress = (index + 1.83) / (chapterCount + 1);
    trigger.scroll(trigger.start + (trigger.end - trigger.start) * chapterProgress);
  }

  return (
    <div className="journey-map" ref={journeyRef}>
      <div className="journey-stage" ref={stageRef}>
        <div className="journey-backdrops" aria-hidden="true">
          {journeyBackgrounds.map((background, index) => (
            <Image className="journey-backdrop" data-layer={index === 0 ? "base" : "hidden"}
              key={background} src={background} alt="" fill sizes="100vw" loading="eager" unoptimized />
          ))}
        </div>
        <canvas className="journey-canvas" aria-hidden="true" />
        <div className="journey-shade" aria-hidden="true" />
        {jobs.map((job, index) => (
          <div className="journey-chapter" data-chapter={index} key={job.company}
            aria-hidden={activeChapter !== null && index !== activeChapter}>
            <div className="container journey-chapter-inner">
              <div className="journey-print">
                <span className="journey-print-outline journey-dither" aria-hidden="true" />
                <div className="journey-print-picture journey-dither">
                  <JourneyAvatar index={index} />
                </div>
              </div>
              <div className="journey-chapter-copy">
                <p className="label journey-level-number journey-dither">Level {index + 1}</p>
                <h3 className="journey-level-title journey-dither">{job.company}</h3>
                <p className="journey-level-subtitle journey-dither">{job.role} <span>· {job.term}</span></p>
                <div className="journey-level-details journey-dither">
                  <InternshipDetails job={job} />
                </div>
              </div>
            </div>
          </div>
        ))}
        <div className="container journey-stage-controls" inert={activeChapter === null || activeChapter < 0}>
          <nav className="journey-gauge" aria-label="Internship chapters">
            <div className="journey-gauge-track" aria-hidden="true"><span /></div>
            <ol>
              {jobs.map((job, index) => (
                <li key={job.company}>
                  <button type="button" onClick={() => goToChapter(index)} aria-label={job.company}
                    aria-current={activeChapter === index ? "step" : undefined}>
                    <span className="journey-gauge-name">{job.company}</span>
                    <span className="journey-gauge-number" aria-hidden="true">{index + 1}</span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
        <div className="journey-opening" inert={activeChapter !== null && activeChapter >= 0}>
          <div className="container journey-opening-inner" data-chapter="0">
            <div className="journey-opening-copy">
              <p className="journey-opening-numeral journey-dither" aria-hidden="true">I</p>
              <p className="label journey-opening-label journey-dither">Journey Map <span>Internships</span></p>
              <h3 className="journey-dither">Experience.</h3>
              <p className="journey-opening-subtitle journey-dither">{subtitle}</p>
              <ol className="journey-opening-levels journey-dither">
                {jobs.map((job, index) => (
                  <li key={job.company}>
                    <span aria-hidden="true">{index + 1}</span>
                    <strong>{job.company}</strong>
                    <span>{job.term}</span>
                  </li>
                ))}
              </ol>
              <ul className="journey-opening-chips journey-dither" aria-label="Development areas">
                <li>Web</li><li>Mobile</li>
              </ul>
              <button className="journey-details-link journey-dither" type="button" onClick={() => goToChapter(0)}>
                Internship details <span aria-hidden="true">↓</span>
              </button>
            </div>
            <div className="journey-print journey-opening-poster journey-dither">
              <JourneyAvatar index={0} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
