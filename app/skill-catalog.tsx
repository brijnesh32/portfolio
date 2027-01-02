"use client";

import { useState } from "react";
import Image from "next/image";
import { skills, type Skill } from "./profile";
import { publicAsset } from "./public-asset";

type SkillSelection = { skill: Skill; groupIndex: number };

const tileLayouts = [
  ["large", "compact", "compact", "wide", "compact", "wide"],
  ["compact", "large", "compact", "compact", "wide", "compact", "compact"],
  ["wide", "compact", "large", "compact", "compact", "compact", "wide", "compact"],
  ["compact", "compact", "wide", "large", "compact", "compact", "wide"],
] as const;

const allSkills = skills.flatMap(({ items }) => items);
const initialSelection: SkillSelection = { skill: skills[0].items[0], groupIndex: 0 };

function SkillLogo({ skill }: { skill: Skill }) {
  return (
    <Image
      className="skill-logo"
      src={publicAsset(`/skills/${skill.icon ?? `${skill.id}.svg`}`)}
      alt=""
      width={160}
      height={160}
      unoptimized
    />
  );
}

function SkillDetails({ selection, layout }: { selection: SkillSelection; layout: "desktop" | "inline" }) {
  const { skill, groupIndex } = selection;

  return (
    <aside className={`panel skill-detail skill-detail-${layout}`} data-skill-group={groupIndex} aria-label="Skill details">
      <div className="skill-detail-art"><SkillLogo skill={skill} /></div>
      <div className="skill-detail-copy">
        <p className="label">{skills[groupIndex].group}</p>
        <h3>{skill.name}</h3>
        <p className="skill-description">{skill.description}</p>
      </div>
    </aside>
  );
}

export function SkillCatalog() {
  const [selection, setSelection] = useState(initialSelection);
  const [revealedSkills, setRevealedSkills] = useState(() => new Set<string>());

  function selectSkill(skill: Skill, groupIndex: number) {
    setSelection({ skill, groupIndex });
    setRevealedSkills((previous) => new Set(previous).add(skill.id));
  }

  function isRevealed(skill: Skill) {
    return Boolean(skill.featured || revealedSkills.has(skill.id));
  }

  function revealAll() {
    setRevealedSkills(new Set(allSkills.map(({ id }) => id)));
  }

  function resetReveals() {
    setRevealedSkills(new Set());
    setSelection(initialSelection);
  }

  const revealedCount = allSkills.filter(isRevealed).length;

  return (
    <>
      <header className="skill-section-header" data-reveal-heading>
        <div className="display-heading skill-heading-copy">
          <p className="label quest-label">Skill Tree</p>
          <h2 id="skills-title">Skills.</h2>
          <p className="section-lede">Select a skill to reveal its logo and see what it does.</p>
        </div>
        <div className="skill-reveal-summary">
          <p className="skill-tally" aria-live="polite"><strong>{revealedCount}</strong><span> / {allSkills.length}</span></p>
          <p className="label">Revealed</p>
          <div className="skill-reveal-actions">
            <button type="button" className="button button-ghost" onClick={revealAll} disabled={revealedCount === allSkills.length}>Reveal all</button>
            <button type="button" className="skill-reset" onClick={resetReveals}>Reset</button>
          </div>
        </div>
      </header>
      <div className="skill-catalog">
        <svg width="0" height="0" aria-hidden="true" className="skill-logo-filters">
          <defs>
            <filter id="skill-logo-ink" colorInterpolationFilters="sRGB">
              <feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -.2126 -.7152 -.0722 0 1" />
              <feComposite in2="SourceAlpha" operator="in" />
            </filter>
          </defs>
        </svg>
        <div className="skill-groups">
          {skills.map(({ group, items }, groupIndex) => (
            <article className="skill-group" key={group} data-skill-group={groupIndex} data-reveal-panel>
              <div className="skill-tiles" role="group" aria-labelledby={`skill-group-${groupIndex}`}>
                <header className="panel skill-group-label">
                  <h3 id={`skill-group-${groupIndex}`}>{group}</h3>
                  <p><strong>{items.filter(isRevealed).length} / {items.length}</strong> revealed</p>
                </header>
                {items.map((skill, itemIndex) => (
                  <div className="skill-tile-cell" key={skill.id} data-tile-size={tileLayouts[groupIndex]?.[itemIndex]}>
                    <button
                      type="button"
                      className="skill-tile"
                      aria-pressed={selection.skill.id === skill.id}
                      data-revealed={isRevealed(skill) ? "" : undefined}
                      onClick={() => selectSkill(skill, groupIndex)}
                    >
                      <span className="skill-tile-name">{skill.name}</span>
                      <span className="skill-tile-mark"><SkillLogo skill={skill} /></span>
                    </button>
                  </div>
                ))}
              </div>
              {selection.groupIndex === groupIndex && <SkillDetails selection={selection} layout="inline" />}
            </article>
          ))}
        </div>
        <SkillDetails selection={selection} layout="desktop" />
        <p className="skill-announcement" role="status">
          {selection.skill.name}. {selection.skill.description}
        </p>
      </div>
    </>
  );
}
