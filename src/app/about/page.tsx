import type { Metadata } from "next";
import Image from "next/image";
import { CareerTimeline } from "@/components/career-timeline";
import { SkillExplorer } from "@/components/skill-explorer";
import { pageMetadata } from "@/lib/metadata";
import { cv, education } from "@/lib/profile";

export const metadata: Metadata = pageMetadata({
  title: "About",
  description: "Explore Omar Rezk’s work in data engineering, data analytics and business intelligence, from Python ETL and SQL warehousing to Power BI and teaching.",
  path: "/about/",
});

export default function AboutPage() {
  return (
    <>
      <header className="shell grid items-center gap-x-16 gap-y-10 py-12 lg:grid-cols-[1.35fr_1fr] lg:py-16">
        <div>
          <h1 className="type-page max-w-[18ch]">I build the pipeline and teach the analysis</h1>
          <div className="mt-6 max-w-[58ch] space-y-4 text-lg">
            <p>I’m a data analyst, Power BI developer and instructor in Cairo. My work connects data engineering, data analytics and business intelligence. I build Python pipelines, manage SQL databases and design reports for managers.</p>
            <p>In class, I ask students to trace a number on a dashboard back to the original records. I use the same test at work, checking each transformation and explaining which comparisons the data supports.</p>
          </div>
          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2">
            <a href={cv.href} download={cv.download} className="btn btn-primary">Download CV</a>
            <a className="link inline-flex min-h-11 items-center" href="#experience">View experience</a>
            <a className="link inline-flex min-h-11 items-center" href="#skills">Explore skills</a>
          </div>
        </div>
        <div className="relative aspect-[5/6] w-full max-w-md overflow-hidden rounded-md bg-studio max-lg:hidden lg:justify-self-end">
          <Image src="/images/omar-portrait-suit-v2.webp" alt="Omar Rezk in a grey suit" fill sizes="448px" className="object-cover" />
        </div>
      </header>

      <section id="experience" className="border-y border-line bg-surface">
        <div className="shell grid items-start gap-x-12 gap-y-8 py-14 lg:grid-cols-[1fr_3fr] lg:py-20">
          <div>
            <h2 className="type-section">Experience</h2>
            <p className="mt-4 max-w-[50ch] text-muted">My work in AI evaluation overlapped with teaching. In both roles I had to spot errors in reasoning and explain how to correct them.</p>
          </div>
          <CareerTimeline detailed />
        </div>
      </section>

      <section id="skills" className="shell py-12 lg:py-16">
        <h2 className="type-section">Skills in practice</h2>
        <p className="mt-3 mb-6 text-muted">Choose an area, then expand a skill to see where I used it.</p>
        <SkillExplorer />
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
