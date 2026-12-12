import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { ArrowRight, ArrowUpRight, Briefcase, CheckCircle2, Download, GraduationCap, Maximize2 } from "lucide-react";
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

const FEATURED = "finsight-finance-analysis";

const impact = [
  { value: "2+", label: "Years of data & AI experience" },
  // Verified source/fact rows: WWI 804,296 + FinSight 50,000 + Uber 103,728 + Bank Loan 38,576 + Pizza 48,620 + Sales Hub 1,006 = 1,046,226.
  { value: "1M+", label: "Data records analyzed across projects" },
  { value: "100+", label: "Learners taught" },
  { value: String(projects.length), label: "Case studies with source files" },
];

// Current roles, from the CV; shown on the portrait card.
const nowRoles = [
  { icon: Briefcase, label: "Now · Al Farouk Educational Services", role: "Marketing Data Analyst" },
  { icon: GraduationCap, label: "Teaching · eYouth", role: "Data Analysis Instructor" },
];

export default function Home() {
  const featured = projectBySlug(FEATURED)!;
  const cover = featured.views[0];
  const moreWork = projects.filter((project) => project.featured && project.slug !== FEATURED);

  return (
    <>
      <section className="relative overflow-hidden pt-20 sm:pt-24" aria-labelledby="hero-title">
        <div aria-hidden className="hero-grid absolute inset-0 -z-20 opacity-50" />
        <div aria-hidden className="absolute -left-36 top-24 -z-10 size-96 rounded-full bg-primary/6 blur-3xl" />
        <div aria-hidden className="absolute -right-36 bottom-0 -z-10 size-[30rem] rounded-full bg-primary/5 blur-3xl" />

        <div className="container-shell grid items-center gap-6 pb-12 pt-4 sm:gap-10 lg:min-h-[calc(88svh-6rem)] lg:grid-cols-[1.05fr_0.95fr] lg:gap-14 lg:py-12">
          {/* Portrait comes first on phones so the face and the name share the first screen. */}
          <div className="relative mx-auto w-full max-w-[32rem] lg:order-last lg:ml-auto">
            <div aria-hidden className="absolute -inset-4 -z-10 rounded-[2.5rem] bg-primary/10 blur-2xl" />
            <div className="relative aspect-[4/3] overflow-hidden rounded-[2rem] border border-border bg-slate-950 shadow-xl sm:aspect-square">
              <Image
                src="/images/omar-portrait-suit-v2.webp"
                alt="Portrait of Omar Rezk"
                fill
                preload
                sizes="(max-width: 1024px) 100vw, 32rem"
                className="object-cover object-[50%_22%]"
              />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
              <ul className="absolute inset-x-4 bottom-4 hidden grid-cols-2 gap-2 sm:inset-x-6 sm:bottom-6 sm:grid" aria-label="Current roles">
                {nowRoles.map((item) => (
                  <li key={item.role} className="rounded-xl border border-white/10 bg-slate-950/75 p-3 text-white backdrop-blur">
                    <item.icon className="size-5 text-white/80" aria-hidden />
                    <p className="mt-2 text-xs text-slate-300">{item.label}</p>
                    <p className="mt-1 text-sm font-semibold">{item.role}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="relative z-10">
            <p className="hidden items-center gap-2 rounded-full border border-primary/20 bg-primary/8 px-3.5 py-2 text-xs font-semibold text-primary sm:inline-flex">
              <span aria-hidden className="size-2 rounded-full bg-emerald-400" />
              Open to Data &amp; BI opportunities
            </p>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground sm:mt-7 sm:text-sm sm:tracking-[0.19em]">
              Data Analyst · BI Analyst · Power BI Developer
            </p>
            <h1 id="hero-title" className="mt-3 text-[clamp(2.6rem,6vw,5rem)] font-semibold leading-[1.02] tracking-[-0.045em] sm:mt-4">
              Omar Rezk
            </h1>
            <p className="mt-2 text-balance text-[clamp(1.45rem,2.9vw,2.4rem)] font-semibold leading-tight tracking-[-0.035em] sm:mt-3">
              Data made clear. <span className="text-gradient">Decisions made better.</span>
            </p>
            <p className="mt-4 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:mt-6 sm:text-lg sm:leading-8">
              I turn raw data into clear business decisions with Power BI, SQL, and Python. Each case study states the business question and links to the notebook, query, or model behind it.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:gap-3">
              <Button render={<Link href="/projects" />} size="lg" className="h-12 rounded-full px-4 shadow-lg shadow-primary/15 sm:h-13 sm:px-7">
                Explore my work <ArrowRight className="size-4" />
              </Button>
              <Button render={<a href="/documents/Omar-Mahmoud-Sophy-Rezk-CV.pdf" download />} variant="outline" size="lg" className="h-12 rounded-full bg-background/60 px-4 backdrop-blur sm:h-13 sm:px-7">
                Download CV <Download className="size-4" />
              </Button>
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted-foreground sm:mt-9" aria-label="At a glance">
              {["Cairo, Egypt", "Available remotely", "English & Arabic"].map((item) => (
                <li key={item} className="inline-flex items-center gap-2">
                  <CheckCircle2 className="size-4 text-primary" aria-hidden /> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-label="Experience in numbers" className="border-y border-border/70 bg-card/45">
        <dl className="container-shell grid grid-cols-2 divide-x divide-y divide-border/70 sm:grid-cols-4 sm:divide-y-0">
          {impact.map((item) => (
            <div key={item.label} className="flex flex-col-reverse p-5 text-center sm:px-4 sm:py-7">
              <dt className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm">{item.label}</dt>
              <dd className="text-2xl font-semibold tracking-[-0.04em] sm:text-3xl">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section id="work" className="section-pad scroll-mt-20">
        <div className="container-shell">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <SectionHeading
              eyebrow="Selected work"
              title="Analytics built around real decisions."
              description="Each project starts from a business question and ends with a finding you can check: the dashboard, the definitions, and the files behind it."
            />
            <Button render={<Link href="/projects" />} variant="outline" className="w-fit shrink-0 rounded-full">
              All {projects.length} case studies <ArrowRight className="size-4" />
            </Button>
          </div>

          <article aria-labelledby="featured-title" className="mt-10 grid overflow-hidden rounded-[1.75rem] border border-border/80 bg-card shadow-xl shadow-primary/5 lg:grid-cols-[1.3fr_1fr]">
            <Link href={`/projects/${featured.slug}`} className="flex items-center border-b border-border/70 bg-muted/40 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary lg:border-b-0 lg:border-r">
              <ViewTransition name={`shot-${featured.slug}`} share="morph" default="none">
                <div className="relative w-full" style={{ aspectRatio: `${cover.width} / ${cover.height}` }}>
                  <Image src={cover.src} alt={`${featured.title}: ${cover.label} dashboard`} fill sizes="(max-width: 1024px) 100vw, 720px" className="object-contain" />
                </div>
              </ViewTransition>
              <span className="sr-only">Open the {featured.shortTitle} case study</span>
            </Link>
            <div className="flex flex-col p-5 sm:p-7">
              <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">Featured · {featured.domain} · Solo project</p>
              <h3 id="featured-title" className="mt-3 text-2xl font-semibold tracking-[-0.03em]">{featured.title}</h3>
              <p className="mt-3 text-sm leading-6 text-muted-foreground"><span className="font-semibold text-foreground/80">Question: </span>{featured.question}</p>
              <p className="mt-4 rounded-xl bg-muted/70 px-3.5 py-3 text-sm leading-6"><span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Finding</span>{featured.headline}</p>
              <div className="mt-auto flex flex-wrap gap-x-5 gap-y-1 pt-5 text-sm font-semibold">
                <Link href={`/projects/${featured.slug}`} className="inline-flex min-h-11 items-center gap-1.5 text-primary underline-offset-4 hover:underline">Read the case study <ArrowRight className="size-4" aria-hidden /></Link>
                <a href={cover.src} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-foreground/80 underline-offset-4 hover:text-primary hover:underline">Full-size dashboard <Maximize2 className="size-4" aria-hidden /></a>
                <a href={featured.evidence[0].href} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1.5 text-foreground/80 underline-offset-4 hover:text-primary hover:underline">Cleaning notebook <ArrowUpRight className="size-4" aria-hidden /></a>
              </div>
            </div>
          </article>

          <div className="mt-6 grid gap-6 md:grid-cols-2 md:[&>*:last-child]:col-span-2 xl:grid-cols-3 xl:[&>*:last-child]:col-span-1">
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
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/70">Ready to collaborate?</p>
                <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Bring me the business question. I&apos;ll help make the data answer it.</h2>
              </div>
              <Button render={<Link href="/contact" />} size="lg" className="h-12 w-fit shrink-0 rounded-full bg-white px-7 text-slate-950 hover:bg-slate-100">
                Start a conversation <ArrowRight className="size-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
