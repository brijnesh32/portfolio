import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import { education, experience, fullName, profile, projects, specializations, workflow } from "./profile";
import { publicAsset } from "./public-asset";

export function CharacterProfile() {
  const avatarAvailable = existsSync(join(process.cwd(), "public", "avatar.webp"));
  const graduationYear = education.dates.match(/\d{4}$/)?.[0] ?? education.dates;
  const stats = [
    { label: "Internships", value: experience.length },
    { label: "Projects", value: Object.keys(projects).length },
    { label: "CGPA", value: education.cgpa },
    { label: "Graduating", value: graduationYear },
  ];

  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="container">
        <header className="display-heading character-profile-heading" data-reveal-heading>
          <p className="label quest-label">Character Profile</p>
          <h2 id="about-title">About me.</h2>
        </header>

        <div className="character-profile">
          <aside className="character-panel character-identity" aria-labelledby="character-name" data-reveal-panel>
            <header className="character-nameplate">
              <h3 id="character-name">{fullName}</h3>
              <p>{profile.role}</p>
            </header>
            <div className="avatar-frame">
              {avatarAvailable ? (
                  <Image
                    src={publicAsset("/avatar.webp")}
                    alt={`Pixel-art developer avatar for ${fullName}`}
                    fill
                    unoptimized
                    sizes="(max-width: 559px) 180px, 280px"
                  />
              ) : (
                <div className="avatar-placeholder" aria-label="Avatar placeholder" role="img">
                  <span aria-hidden="true" />
                </div>
              )}
            </div>
            <dl className="character-stats">
              {stats.map(({ label, value }) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </aside>

          <div className="character-panel character-details" data-reveal-panel>
            <section className="character-detail" aria-labelledby="character-intro">
              <h3 id="character-intro" className="character-heading">Introduction</h3>
              <p>{profile.summary}</p>
            </section>

            <div className="character-records">
              <section className="character-detail" aria-labelledby="character-education">
                <h3 id="character-education" className="character-heading">Education</h3>
                <p className="character-entry-title">{education.degree}</p>
                <p>{education.college}</p>
                <p className="character-date">{education.dates}</p>
                <p className="character-coursework">{education.coursework.join(" · ")}</p>
              </section>
              <section className="character-detail" aria-labelledby="character-experience">
                <h3 id="character-experience" className="character-heading">Experience</h3>
                <ul className="character-jobs">
                  {experience.map((job) => (
                    <li key={job.company}>
                      <p className="character-entry-title">{job.company}</p>
                      <p>{job.role} · {job.term}</p>
                    </li>
                  ))}
                </ul>
                <a className="character-link" href="#experience">View full experience <span aria-hidden="true">↓</span></a>
              </section>
            </div>

            <section className="character-detail" aria-labelledby="character-specializations">
              <h3 id="character-specializations" className="character-heading">Developer specializations</h3>
              <ul className="character-specializations">
                {specializations.map(({ name, tools }) => (
                  <li key={name}>
                    <p className="character-entry-title">{name}</p>
                    <p>{tools}</p>
                  </li>
                ))}
              </ul>
              <p className="character-verification">{workflow.map((step) => step.description).join(" ")}</p>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
