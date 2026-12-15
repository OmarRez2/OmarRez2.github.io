import type { Metadata } from "next";
import Image from "next/image";
import { CareerTimeline } from "@/components/career-timeline";
import { SkillsMatrix } from "@/components/skills-matrix";
import { pageMetadata } from "@/lib/metadata";
import { cv, education, experiences } from "@/lib/profile";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description: "Omar Rezk's experience in analytics, teaching and AI evaluation, with education, languages and a skills matrix that links every skill to a project.",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <>
      <header className="shell grid items-end gap-x-16 gap-y-10 pt-14 pb-16 lg:grid-cols-[1.35fr_1fr] lg:pt-20 lg:pb-24">
        <div>
          <h1 className="type-page max-w-[15ch]">I analyse data, then teach people to read it</h1>
          <div className="mt-8 max-w-[62ch] space-y-5 text-lg">
            <p>I am a data analyst, BI analyst and Power BI developer based in Cairo. I start with the business question, check the data before trusting it, and build the SQL, model and report that answer it.</p>
            <p>Teaching shapes how I work. Helping more than 100 learners has sharpened the way I explain technical ideas and design reports people can follow on first use.</p>
            <p>From 2023 to 2026 I also evaluated AI models for accuracy and reasoning, which means looking for answers that sound right and are not.</p>
          </div>
          <a href={cv.href} download={cv.download} className="btn btn-primary mt-9">Download CV</a>
        </div>
        <div className="relative aspect-[5/6] w-full max-w-md overflow-hidden rounded-md bg-studio max-lg:hidden lg:justify-self-end">
          <Image src="/images/omar-portrait-suit-v2.webp" alt="Omar Rezk in a grey suit" fill sizes="448px" className="object-cover" />
        </div>
      </header>

      <section id="experience" className="border-y border-line bg-surface">
        <div className="shell py-16 lg:py-24">
          <h2 className="type-section">Experience</h2>
          <div className="mt-9"><CareerTimeline /></div>
          <div className="mt-16 grid gap-x-16 gap-y-12 lg:grid-cols-2">
            {experiences.map((item) => (
              <article key={`${item.company}-${item.role}`} className="border-t border-ink pt-5">
                <h3 className="type-sub">{item.role}</h3>
                <p className="mt-1 font-medium">
                  {item.companyUrl ? <a href={item.companyUrl} target="_blank" rel="noreferrer" className="link">{item.company}</a> : item.company}
                  {item.location ? <span className="font-normal text-muted">, {item.location}</span> : null}
                </p>
                <p className="type-data text-muted">{item.period}</p>
                <p className="mt-4">{item.summary}</p>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-muted marker:text-context">
                  {item.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="skills" className="shell py-16 lg:py-24">
        <h2 className="type-section">Skills, and the project that shows each one</h2>
        <p className="mt-4 mb-10 max-w-[60ch] text-muted">Select a project to open the case study that uses the skill.</p>
        <SkillsMatrix />
      </section>

      <section className="border-t border-line bg-surface">
        <div className="shell grid gap-x-16 gap-y-10 py-16 sm:grid-cols-2 lg:grid-cols-3 lg:py-20">
          <div>
            <h2 className="type-sub">Education</h2>
            <p className="mt-3">{education.degree}</p>
            <p className="text-muted">{education.school}, {education.period}</p>
            <p className="text-muted">{education.detail}</p>
          </div>
          <div>
            <h2 className="type-sub">Professional training</h2>
            <p className="mt-3">Professional Data Analyst Track, DEPI</p>
            <p className="text-muted">Completed 2026, 214 hours</p>
          </div>
          <div>
            <h2 className="type-sub">Languages</h2>
            <p className="mt-3">Arabic, native</p>
            <p>English, professional working proficiency</p>
          </div>
        </div>
      </section>
    </>
  );
}
