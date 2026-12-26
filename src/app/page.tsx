import type { Metadata } from "next";
import Image from "next/image";
import { Kpi } from "@/components/kpi";
import Link from "next/link";
import { CareerTimeline } from "@/components/career-timeline";
import { FindingChart } from "@/components/finding-chart";
import { jsonLd, pageMetadata } from "@/lib/metadata";
import { contact, cv, education, roles, siteUrl, teachingImpact } from "@/lib/profile";
import { projects, type Project } from "@/lib/projects";

export const metadata: Metadata = pageMetadata({
  title: "Omar Rezk | Data Engineering, Data Analytics and Business Intelligence",
  description: "Cairo-based data analyst, Power BI developer and instructor Omar Rezk builds Python pipelines, manages PostgreSQL databases and automates management reporting.",
  path: "/",
});

const profileJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  url: `${siteUrl}/`,
  mainEntity: {
    "@type": "Person",
    "@id": `${siteUrl}/#omar`,
    name: "Omar Rezk",
    alternateName: ["Omar Mahmoud Sobhy Rezk", "Omar Mahmoud Sophy Rezk"],
    url: `${siteUrl}/`,
    image: `${siteUrl}/images/omar-portrait-suit-v2.webp`,
    jobTitle: "Data Analyst and Power BI Developer",
    email: `mailto:${contact.email}`,
    address: { "@type": "PostalAddress", addressLocality: "Cairo", addressCountry: "EG" },
    sameAs: [contact.linkedin, contact.github, contact.kaggle, contact.facebook, contact.instagram],
    knowsAbout: ["Data Engineering", "Data Analytics", "ETL", "Data warehousing", "PostgreSQL", "Supabase", "Power Query", "Reporting automation", "Data Analytics Instruction", "Business intelligence", "Power BI", "DAX", "SQL", "Python", "Data modeling"],
    knowsLanguage: ["ar", "en"],
    worksFor: { "@type": "Organization", name: "Al Farouk Educational Services" },
    alumniOf: { "@type": "CollegeOrUniversity", name: education.school },
  },
};

const workflow = [
  ["Data engineering", "Extract, clean and load data with Python and SQL."],
  ["Data quality", "Validate records and reconcile totals against the source."],
  ["Business intelligence", "Model data in Power BI and automate recurring reports."],
  ["Instruction", "Teach analysts to question a metric and explain the result."],
];

const proof = [
  { skill: "SQL", claim: "Wrote 17 SQL Server queries on 103,728 trips, starting with quality checks", project: "uber-trips-analytics" },
  { skill: "Power BI and DAX", claim: "Built a report with 22 DAX measures and year-on-year comparisons", project: "finsight-finance-analysis" },
  { skill: "Python", claim: "Cleaned 50,069 raw rows in a notebook that records every decision", project: "finsight-finance-analysis" },
  { skill: "Leading delivery", claim: "Integrated the warehouse and Power BI report and built the Meridian web demo", project: "meridian-supply-chain-intelligence" },
  { skill: "Teaching", claim: <>I taught <Kpi value="100+" /> learners at Almentor. At eYouth I teach SQL and Power BI. In 2026, {teachingImpact.students} students attended my Digital Egypt Cubs sessions</>, project: null },
];

const [flagship, ...rest] = projects;
const featured = rest.slice(0, 3);

function Hero() {
  return (
    <section className="on-studio bg-studio text-studio-text">
      <div className="shell relative flex flex-col lg:block">
        <div className="portrait-light relative -mx-[clamp(1.25rem,4vw,3.5rem)] h-[min(43svh,27rem)] lg:absolute lg:inset-y-0 lg:right-0 lg:mx-0 lg:h-auto lg:w-[54%]">
          <Image src="/images/omar-portrait-suit-v2.webp" alt="Portrait of Omar Rezk" fill preload sizes="(max-width: 1024px) 100vw, 54vw" className="portrait-fade object-cover object-[50%_18%]" />
        </div>
        <div className="relative z-10 -mt-14 pb-24 lg:mt-0 lg:flex lg:min-h-[min(40rem,calc(100svh-12.5rem))] lg:flex-col lg:justify-center lg:py-14">
          <h1 className="type-hero max-w-[6ch]">Omar Rezk</h1>
          <p className="mt-4 text-base font-semibold leading-tight sm:text-xl lg:mt-6">
            <span className="block text-2xl font-bold sm:text-3xl">Data Engineering</span>{" "}
            <span className="block">Data Analytics · Business Intelligence</span>
          </p>
          <p className="mt-2 text-balance font-medium text-studio-muted lg:text-lg">{roles}</p>
          <p className="type-finding mt-3 max-w-[19ch]">Data made clear. <span className="hero-type">Decisions made better.</span></p>
          <div className="mt-5 flex flex-wrap gap-3 lg:mt-7">
            <Link href="/projects/" className="btn btn-primary">Explore my work</Link>
            <a href={cv.href} download={cv.download} className="btn btn-quiet">Download CV</a>
          </div>
        </div>
      </div>
      <div className="border-t border-studio-line">
        {/* Reserve the desktop contact link’s safe area beside the workflow. */}
        <dl className="shell grid gap-x-8 gap-y-6 py-7 sm:grid-cols-2 lg:grid-cols-4 lg:pe-48">
          {workflow.map(([area, detail]) => (
            <div key={area}>
              <dt className="type-sub">{area}</dt>
              <dd className="mt-2 max-w-[28ch] leading-snug text-studio-muted">{detail}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function FlagshipWork({ project }: { project: Project }) {
  return (
    <article>
      <div className="grid gap-x-14 gap-y-9 lg:grid-cols-[1.1fr_1fr]">
        <div>
          <p className="text-muted">{project.title}. {project.team?.label}.</p>
          <h3 className="type-section mt-3">{project.finding}</h3>
          <p className="mt-5 max-w-[58ch] text-lg">{project.description}</p>
          <p className="mt-3 max-w-[58ch] text-muted">{project.role}</p>
          <p className="mt-6 flex flex-wrap gap-x-7">
            <Link href={`/projects/${project.slug}/`} className="link inline-flex min-h-11 items-center">Read the case study<span className="sr-only">: {project.title}</span></Link>
            {project.liveUrl ? <a href={project.liveUrl} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center">Open the Meridian web demo</a> : null}
          </p>
        </div>
        <FindingChart project={project} />
      </div>
      <Link href={`/projects/${project.slug}/`} tabIndex={-1} aria-hidden className="mt-10 block overflow-hidden rounded-md border border-line">
        <Image src={project.views[0].src} alt="" width={project.views[0].width} height={project.views[0].height} sizes="(max-width: 1344px) 100vw, 1232px" className="h-auto w-full" />
      </Link>
    </article>
  );
}

function FeaturedWork({ project, wide }: { project: Project; wide: boolean }) {
  return (
    <article className={`border-t border-ink pt-7 ${wide ? "grid gap-x-14 gap-y-8 lg:col-span-2 lg:grid-cols-2" : "flex flex-col gap-8"}`}>
      <div>
        <p className="text-muted">{project.title}</p>
        <h3 className="type-finding mt-2">{project.finding}</h3>
        <p className="mt-4 max-w-[56ch] text-muted">{project.description}</p>
        <Link href={`/projects/${project.slug}/`} className="link mt-2 inline-flex min-h-11 items-center">Read the case study<span className="sr-only">: {project.title}</span></Link>
      </div>
      <FindingChart project={project} />
    </article>
  );
}

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(profileJsonLd)} />
      <Hero />

      <section id="work" className="shell py-16 lg:py-24">
        <h2 className="type-page max-w-[18ch]">What the data showed</h2>
        <p className="mt-5 mb-12 max-w-[60ch] text-lg text-muted lg:mb-16">Four projects, each led by its finding. Every chart is drawn from the project&apos;s public files, which are linked below it.</p>
        <FlagshipWork project={flagship} />
        <div className="mt-20 grid gap-x-14 gap-y-16 lg:grid-cols-2">
          {featured.map((project, index) => <FeaturedWork key={project.slug} project={project} wide={index === 2} />)}
        </div>
        <Link href="/projects/" className="btn btn-quiet mt-14">See all six case studies</Link>
      </section>

      <section className="border-y border-line bg-surface">
        <div className="shell grid gap-x-16 gap-y-10 py-16 lg:grid-cols-[1fr_1.7fr] lg:py-24">
          <div>
            <h2 className="type-section">How I use my skills</h2>
            <Link href="/about/#skills" className="link mt-3 inline-flex min-h-11 items-center">Explore skills by area</Link>
          </div>
          <dl className="border-t border-ink">
            {proof.map((item) => (
              <div key={item.skill} className="grid gap-x-8 gap-y-1 border-b border-line py-5 sm:grid-cols-[11rem_1fr]">
                <dt className="type-sub">{item.skill}</dt>
                <dd>
                  {item.claim}.{" "}
                  <Link href={item.project ? `/projects/${item.project}/` : "/about/#eyouth"} className="link whitespace-nowrap">
                    {item.project ? projects.find((project) => project.slug === item.project)!.shortTitle : "Teaching at eYouth"}
                  </Link>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="shell py-16 lg:py-24">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 className="type-section max-w-[24ch]">My work in analytics, teaching and AI evaluation</h2>
          <Link href="/about/#experience" className="link inline-flex min-h-11 items-center">Read about each role</Link>
        </div>
        <CareerTimeline />
      </section>
    </>
  );
}
