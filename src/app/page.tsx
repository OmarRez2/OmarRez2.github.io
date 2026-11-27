import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { ArrowRight, ArrowUpRight, Code2, Download, Link2, Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ProjectCard } from "@/components/project-card";
import { SectionHeading } from "@/components/section-heading";
import { experiences, projectBySlug, projects, proofPoints } from "@/lib/portfolio-data";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: "Omar Rezk | Data Analyst & Power BI Developer",
    description: "Power BI, SQL, and Python case studies, each linked to the notebook, query, or model behind it.",
    url: "/",
    images: [{ url: "/images/omar-social-suit-v2.jpg", width: 1254, height: 1254, type: "image/jpeg", alt: "Omar Rezk — Data Analyst and Power BI Developer" }],
  },
};

const FLAGSHIP = "finsight-finance-analysis";

const impact = [
  { value: "2+", label: "Years of data & AI experience" },
  { value: "190K+", label: "Records analyzed in case studies" },
  { value: "100+", label: "Learners taught" },
  { value: String(projects.length), label: "Case studies with source files" },
];

export default function Home() {
  const flagship = projectBySlug(FLAGSHIP)!;
  const cover = flagship.views[0];
  const moreWork = projects.filter((project) => project.featured && project.slug !== FLAGSHIP);

  return (
    <>
      <section className="relative overflow-hidden pt-24 sm:pt-28" aria-labelledby="hero-title">
        <div aria-hidden className="hero-grid absolute inset-0 -z-20 opacity-40" />
        <div className="container-shell grid items-center gap-10 pb-12 pt-4 lg:grid-cols-[0.95fr_1.05fr] lg:gap-14 lg:pb-16 lg:pt-8">
          <div>
            <p className="flex items-center gap-3 text-sm text-muted-foreground">
              <Image src="/images/omar-avatar.webp" alt="" width={44} height={44} className="size-11 rounded-full border border-border object-cover" />
              <span>
                <span className="block font-semibold text-foreground">Omar Rezk</span>
                <span className="inline-flex items-center gap-1.5"><span aria-hidden className="size-2 rounded-full bg-emerald-500" />Cairo, Egypt · Open to Data &amp; BI roles</span>
              </span>
            </p>
            <h1 id="hero-title" className="mt-5 sm:mt-6 text-balance text-[clamp(2.35rem,5vw,4rem)] font-semibold leading-[1.05] tracking-[-0.045em]">
              Data Analyst &amp; <span className="text-gradient">Power&nbsp;BI Developer</span>
            </h1>
            <p className="mt-5 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              I clean, model, and explain business data with SQL, Python, and Power BI. Every case study links to the notebook, query, or model behind it.
            </p>
            <div className="mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:gap-3">
              <Button render={<Link href={`/projects/${flagship.slug}`} />} size="lg" className="h-12 rounded-full px-6 shadow-lg shadow-primary/15">
                Flagship case study: {flagship.shortTitle} <ArrowRight className="size-4" />
              </Button>
              <Button render={<a href="/documents/Omar-Mahmoud-Sophy-Rezk-CV.pdf" download />} variant="outline" size="lg" className="h-12 rounded-full bg-background/60 px-6">
                Download CV <Download className="size-4" />
              </Button>
            </div>
            <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-0 text-sm sm:mt-4 sm:gap-x-5" aria-label="Contact">
              <li><a href="mailto:orezk337@gmail.com" className="inline-flex min-h-11 items-center gap-2 font-medium text-foreground/85 underline-offset-4 hover:text-primary hover:underline"><Mail className="size-4 text-primary" aria-hidden />orezk337@gmail.com</a></li>
              <li><a href="https://www.linkedin.com/in/omar-rezk-70868b211/" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 font-medium text-foreground/85 underline-offset-4 hover:text-primary hover:underline"><Link2 className="size-4 text-primary" aria-hidden />LinkedIn</a></li>
              <li><a href="https://github.com/OmarRez2" target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-2 font-medium text-foreground/85 underline-offset-4 hover:text-primary hover:underline"><Code2 className="size-4 text-primary" aria-hidden />GitHub</a></li>
            </ul>
            <p className="mt-2 max-w-xl text-xs leading-5 text-muted-foreground sm:text-sm sm:leading-6">
              Now: Marketing Data Analyst at Al Farouk Educational Services and Data Analysis Instructor at eYouth.
            </p>
          </div>

          <article aria-labelledby="flagship-title" className="overflow-hidden rounded-[1.75rem] border border-border/80 bg-card shadow-2xl shadow-primary/10">
            <div className="flex items-center justify-between gap-3 border-b border-border/70 px-5 py-3">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Flagship case study</p>
              <p className="hidden text-xs text-muted-foreground sm:block">{flagship.scale}</p>
            </div>
            <Link href={`/projects/${flagship.slug}`} className="block focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary">
              <ViewTransition name={`shot-${flagship.slug}`} share="morph" default="none">
                <div className="relative bg-muted/40" style={{ aspectRatio: `${cover.width} / ${cover.height}` }}>
                  <Image src={cover.src} alt={`${flagship.title}: ${cover.label} dashboard`} fill preload sizes="(max-width: 1024px) 100vw, 640px" className="object-contain" />
                </div>
              </ViewTransition>
              <span className="sr-only">Open the {flagship.shortTitle} case study</span>
            </Link>
            <div className="p-5 sm:p-6">
              <h2 id="flagship-title" className="text-xl font-semibold tracking-[-0.025em]">{flagship.title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{flagship.question}</p>
              <p className="mt-4 border-l-2 border-primary pl-3 text-sm font-medium leading-6">{flagship.headline}</p>
              <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold">
                <Link href={`/projects/${flagship.slug}`} className="inline-flex min-h-11 items-center gap-1.5 text-primary underline-offset-4 hover:underline">Read case study <ArrowRight className="size-4" /></Link>
                <a href={flagship.evidence[0].href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-foreground/80 underline-offset-4 hover:text-primary hover:underline">Open the cleaning notebook <ArrowUpRight className="size-4" /></a>
              </div>
            </div>
          </article>
        </div>
      </section>

      <section aria-label="At a glance" className="border-y border-border/70 bg-card/45">
        <dl className="container-shell grid grid-cols-2 divide-x divide-y divide-border/70 sm:grid-cols-4 sm:divide-y-0">
          {impact.map((item) => (
            <div key={item.label} className="flex flex-col-reverse p-5 text-center sm:px-4 sm:py-7">
              <dt className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm">{item.label}</dt>
              <dd className="text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="section-pad">
        <div className="container-shell">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="More case studies"
              title="One question, one finding, one source to check."
              description="Each card states the business question and the supported finding. The case study shows my role, the dashboard, and the files behind it."
            />
            <Button render={<Link href="/projects" />} variant="outline" className="w-fit shrink-0 rounded-full">
              All {projects.length} case studies <ArrowRight className="size-4" />
            </Button>
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {moreWork.map((project) => <ProjectCard key={project.slug} project={project} />)}
          </div>
        </div>
      </section>

      <section className="section-pad border-y border-border/70 bg-card/35" aria-labelledby="proof-title">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div>
            <p className="eyebrow">Skills, with proof</p>
            <h2 id="proof-title" className="mt-4 text-balance text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Don&apos;t take the skills list on trust.</h2>
            <p className="mt-5 text-base leading-8 text-muted-foreground">Each skill below links to the exact file or page that shows it. The full matrix, including skills from my CV and roles, is on the About page.</p>
            <Button render={<Link href="/about#skills" />} variant="link" className="mt-4 h-auto p-0 text-primary">
              See the evidence for each skill <ArrowRight className="size-4" />
            </Button>
          </div>
          <ul className="divide-y divide-border/70 rounded-3xl border border-border/70 bg-background/80">
            {proofPoints.map((point) => {
              const project = projectBySlug(point.project)!;
              return (
                <li key={point.skill} className="grid gap-1 p-5 sm:grid-cols-[11rem_1fr_auto] sm:items-center sm:gap-5">
                  <p className="text-sm font-semibold">{point.skill}</p>
                  <p className="text-sm leading-6 text-muted-foreground">{point.proof} <span className="whitespace-nowrap">({project.shortTitle})</span></p>
                  <a href={point.href} target="_blank" rel="noreferrer" aria-label={`Inspect ${point.skill} evidence in ${project.shortTitle}`} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary underline-offset-4 hover:underline">
                    Inspect <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="section-pad">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.75fr_1.25fr] lg:gap-16">
          <div>
            <SectionHeading eyebrow="Experience" title="Analytics, teaching, and AI evaluation." />
            <Button render={<Link href="/about" />} variant="link" className="mt-5 h-auto p-0 text-primary">
              Read my full profile <ArrowRight className="size-4" />
            </Button>
          </div>
          <ol className="border-l border-border/80 pl-5 sm:pl-8">
            {experiences.slice(0, 3).map((item) => (
              <li key={`${item.company}-${item.role}`} className="relative border-b border-border/70 py-6 first:pt-0 last:border-b-0">
                <span aria-hidden className="absolute -left-[1.58rem] top-2 size-3 rounded-full border-2 border-background bg-primary sm:-left-[2.35rem]" />
                <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
                  <div>
                    <h3 className="text-lg font-semibold tracking-[-0.02em]">{item.role}</h3>
                    <p className="mt-0.5 text-sm font-semibold text-primary">
                      {item.companyUrl ? (
                        <a href={item.companyUrl} target="_blank" rel="noopener noreferrer" className="underline-offset-4 hover:underline focus-visible:underline">{item.company}</a>
                      ) : item.company}
                    </p>
                  </div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{item.period}</p>
                </div>
                <p className="mt-3 max-w-2xl text-sm leading-7 text-muted-foreground">{item.summary}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="pb-20 sm:pb-28">
        <div className="container-shell">
          <div className="relative overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-12 text-white shadow-2xl shadow-blue-950/25 sm:px-10 lg:px-14 lg:py-14">
            <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_10%_120%,color-mix(in_srgb,var(--primary)_22%,transparent),transparent_45%)]" />
            <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70">Hiring or have a data question?</p>
                <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Bring me the business question. I&apos;ll help make the data answer it.</h2>
              </div>
              <Button render={<Link href="/contact" />} size="lg" className="h-12 w-fit shrink-0 rounded-full bg-white px-7 text-slate-950 hover:bg-slate-100">
                Contact Omar <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
