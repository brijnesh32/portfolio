import { existsSync } from "node:fs";
import { join } from "node:path";
import type { ReactNode } from "react";
import Image from "next/image";
import { CharacterProfile } from "./character-profile";
import { PortfolioReveals } from "./portfolio-reveals";
import { experience, fullName, profile, projects } from "./profile";
import type { PortfolioProject } from "./profile";
import { ScrollProgress } from "./scroll-progress";
import { SkillCatalog } from "./skill-catalog";
import { WorkshopIntro } from "./workshop-intro";

const waveform = [9, 16, 12, 25, 35, 19, 29, 39, 24, 14, 28, 19, 12, 7];
const journey = [...experience].reverse();

function SectionHeading({ id, label, title, children }: {
  id: string;
  label: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="section-heading" data-reveal-heading>
      <p className="label quest-label">{label}</p>
      <h2 id={id}>{title}.</h2>
      <p className="section-lede">{children}</p>
    </div>
  );
}

function TechList({ items }: { items: string[] }) {
  return (
    <ul className="tech-list" aria-label="Technologies">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

function ProjectCard({ id, project, children }: {
  id: string;
  project: PortfolioProject;
  children: ReactNode;
}) {
  return (
    <article className="panel project-card" aria-labelledby={id} data-reveal-panel>
      {children}
      <div className="project-copy">
        <h3 id={id}>{project.name}</h3>
        <p>{project.description}</p>
        <TechList items={project.stack} />
        <ul className="highlight-list">
          {project.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
        </ul>
        {(project.caseStudyUrl || project.githubUrl) && (
          <div className="project-links">
            {project.caseStudyUrl && <a className="button button-ghost" href={project.caseStudyUrl}>Case study</a>}
            {project.githubUrl && <a className="button button-ghost" href={project.githubUrl}>GitHub</a>}
          </div>
        )}
      </div>
    </article>
  );
}

export default function PortfolioPage() {
  const resumeAvailable = existsSync(join(process.cwd(), "public", "resume.pdf"));

  return (
    <>
      <a className="skip-link" href="#about">Skip to about</a>
      <header className="site-header">
        <div className="container header-inner">
          <a className="wordmark" href="#top" aria-label={`${fullName}, back to top`}>
            <span className="wordmark-square" aria-hidden="true" />
            <span>{fullName}</span>
          </a>
          <nav className="site-nav" aria-label="Main navigation">
            <a href="#about">About</a>
            <a href="#skills">Skills</a>
            <a href="#work">Projects</a>
            <a href="#experience">Experience</a>
            <a className="button nav-contact" href="#contact">Contact</a>
          </nav>
        </div>
        <ScrollProgress />
      </header>

      <main id="portfolio-content">
        <WorkshopIntro />

        <CharacterProfile />

        <section className="section toolkit" id="skills" aria-labelledby="skills-title">
          <div className="container">
            <SkillCatalog />
          </div>
        </section>

        <section className="section work" id="work" aria-labelledby="work-title">
          <div className="container">
            <SectionHeading id="work-title" label="Completed Quests" title="Selected projects">
              An interview practice app and a traffic simulation.
            </SectionHeading>
            <div className="project-list">
              <ProjectCard id="mocktalk-title" project={projects.mockTalk}>
                <div className="project-visual mock-visual" aria-hidden="true">
                  <div className="mock-window">
                    <div className="mock-window-bar"><i /><i /><i /><span>{projects.mockTalk.name}</span></div>
                    <div className="mock-window-content">
                      <span className="label">Practice interview</span>
                      <p>Tell me about a project you’re proud of.</p>
                      <div className="waveform">
                        {waveform.map((height, index) => <i key={index} style={{ height }} />)}
                      </div>
                    </div>
                  </div>
                </div>
              </ProjectCard>
              <ProjectCard id="road-network-title" project={projects.roadNetwork}>
                <div className="project-visual project-image">
                  <Image
                    src="/road-network.webp"
                    alt="Pixel-art city map with an amber route highlighted across the street network."
                    fill
                    unoptimized
                    sizes="(min-width: 860px) 30vw, 100vw"
                  />
                </div>
              </ProjectCard>
            </div>
          </div>
        </section>

        <section className="section experience" id="experience" aria-labelledby="experience-title">
          <div className="container">
            <SectionHeading id="experience-title" label="Journey Map" title="Experience">
              Internships across education, delivery logistics, and campaign reporting.
            </SectionHeading>
            <div className="journey-map" data-journey>
              <div className="journey-rail" aria-hidden="true"><span className="journey-fill" /></div>
              <ol className="journey-list">
                {journey.map((job) => (
                  <li className="journey-stop" key={job.company}>
                    <article className="panel job-card" data-reveal-panel>
                      <p className="label job-role">{job.role}</p>
                      <h3>{job.company}</h3>
                      <p className="job-term">{job.term}</p>
                      <TechList items={job.stack} />
                      <ul className="highlight-list">
                        {job.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                      </ul>
                    </article>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section className="section closing" id="contact" aria-labelledby="contact-title">
          <div className="container">
            <SectionHeading id="contact-title" label="Join My Party" title="Get in touch">
              Reach me by email or phone, or connect on LinkedIn and GitHub.
            </SectionHeading>
            <address className="contact-links" data-reveal-panel>
              <div className="contact-actions">
                <a className="button" href={`mailto:${profile.email}`}>{profile.email}</a>
                <a className="button button-ghost" href={profile.linkedin}>LinkedIn</a>
                <a className="button button-ghost" href={profile.github}>GitHub</a>
                {resumeAvailable && <a className="button button-ghost" href="/resume.pdf" download>Download résumé</a>}
              </div>
              <a className="contact-phone" href={`tel:${profile.phone.replaceAll(" ", "")}`}>{profile.phone}</a>
            </address>
          </div>
        </section>
        <PortfolioReveals />
      </main>

      <footer className="site-footer">
        <p>{fullName} · {profile.role}</p>
      </footer>
    </>
  );
}
