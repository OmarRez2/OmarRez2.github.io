import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Code2, ExternalLink, FileCode2, Globe } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DashboardViewer } from "@/components/dashboard-viewer";
import { projects } from "@/lib/portfolio-data";

type ProjectPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: ProjectPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) return { title: "Project not found" };
  const image = project.views[0].src;
  return {
    title: project.title,
    description: `${project.description} ${project.headline}`,
    alternates: { canonical: `/projects/${project.slug}/` },
    openGraph: {
      title: `${project.title} | Omar Rezk`,
      description: project.description,
      url: `/projects/${project.slug}/`,
      images: [{ url: image, alt: `${project.title} dashboard` }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${project.title} | Omar Rezk`,
      description: project.description,
      images: [image],
    },
  };
}

const sections = [
  { id: "summary", label: "Summary" },
  { id: "approach", label: "Approach" },
  { id: "findings", label: "Findings" },
  { id: "evidence", label: "Evidence & definitions" },
  { id: "recommendations", label: "Recommendations" },
];

export default async function ProjectDetailsPage({ params }: ProjectPageProps) {
  const { slug } = await params;
  const index = projects.findIndex((item) => item.slug === slug);
  const project = projects[index];
  if (!project) notFound();
  const nextProject = projects[(index + 1) % projects.length];
  const previousProject = projects[(index - 1 + projects.length) % projects.length];
  const projectJsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.description,
    abstract: project.headline,
    url: `https://omarrez2.github.io/projects/${project.slug}/`,
    image: `https://omarrez2.github.io${project.views[0].src}`,
    dateCreated: project.year,
    author: { "@type": "Person", name: "Omar Rezk", url: "https://omarrez2.github.io" },
    ...(project.team ? { contributor: { "@type": "Organization", name: project.team } } : {}),
    isBasedOn: project.github,
    keywords: project.tech.join(", "),
  };

  return (
    <article>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(projectJsonLd).replace(/</g, "\\u003c") }}
      />
      <header className="relative border-b border-border/70 pt-22 sm:pt-24">
        <div aria-hidden className="hero-grid absolute inset-0 -z-20 opacity-35" />
        <div className="container-shell pb-8 pt-4 sm:pb-10">
          <Link href="/projects" className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-muted-foreground transition hover:text-primary">
            <ArrowLeft className="size-4" /> All case studies
          </Link>
          <div className="mt-3 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="eyebrow">{project.eyebrow}</p>
              <h1 className="mt-3 text-balance text-3xl font-semibold leading-[1.1] tracking-[-0.04em] sm:text-4xl lg:text-5xl">{project.title}</h1>
              <p className="mt-3 text-pretty text-base leading-7 text-muted-foreground">{project.description}</p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              {project.liveUrl ? (
                <Button render={<a href={project.liveUrl} target="_blank" rel="noreferrer" />} className="h-11 rounded-full px-5">
                  Open live site <Globe className="size-4" />
                </Button>
              ) : null}
              <Button render={<a href={project.github} target="_blank" rel="noreferrer" />} variant={project.liveUrl ? "outline" : "default"} className="h-11 rounded-full px-5">
                View repository <Code2 className="size-4" />
              </Button>
            </div>
          </div>
          <div className="mt-6">
            <DashboardViewer slug={project.slug} title={project.title} views={project.views} preload />
          </div>
        </div>
      </header>

      <nav aria-label="Case study sections" className="sticky top-16 z-30 border-b border-border/70 bg-background/90 backdrop-blur-xl">
        <div className="container-shell flex gap-1 overflow-x-auto py-1.5 [scrollbar-width:none]">
          {sections.map((section) => (
            <a key={section.id} href={`#${section.id}`} className="inline-flex min-h-10 shrink-0 items-center rounded-full px-3.5 text-xs font-semibold text-muted-foreground transition hover:bg-muted hover:text-foreground">
              {section.label}
            </a>
          ))}
        </div>
      </nav>

      <section id="summary" aria-labelledby="summary-title" className="scroll-mt-32 pt-10 sm:pt-14">
        <div className="container-shell">
          <h2 id="summary-title" className="sr-only">Summary</h2>
          <dl className="grid gap-px overflow-hidden rounded-3xl border border-border/70 bg-border/70 md:grid-cols-2">
            <div className="bg-card p-6 sm:p-7">
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Business question</dt>
              <dd className="mt-3 text-lg font-medium leading-8">{project.question}</dd>
            </div>
            <div className="bg-card p-6 sm:p-7">
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">My contribution{project.team ? ` · ${project.team}` : ""}</dt>
              <dd className="mt-3 text-sm leading-7 text-foreground/85">{project.role}</dd>
            </div>
            <div className="bg-card p-6 sm:p-7">
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Supported finding</dt>
              <dd className="mt-3 text-sm leading-7 text-foreground/85">{project.headline} <a href="#findings" className="font-semibold text-primary underline-offset-4 hover:underline">All findings</a></dd>
            </div>
            <div className="bg-card p-6 sm:p-7">
              <dt className="text-xs font-semibold uppercase tracking-[0.14em] text-primary">Inspect the work</dt>
              <dd className="mt-3">
                <ul className="space-y-1 text-sm">
                  {project.evidence.slice(0, 3).map((item) => (
                    <li key={item.href}>
                      <a href={item.href} target="_blank" rel="noreferrer" className="inline-flex min-h-9 items-center gap-1.5 font-semibold text-primary underline-offset-4 hover:underline">
                        <FileCode2 className="size-4 shrink-0" aria-hidden />{item.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>

          <dl className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {project.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse rounded-2xl border border-border/70 bg-card p-5">
                <dt className="mt-2 text-xs leading-5 text-muted-foreground sm:text-sm">{stat.label}</dt>
                <dd className="text-xl font-semibold tracking-[-0.04em] sm:text-2xl">{stat.value}</dd>
              </div>
            ))}
          </dl>
          {project.statsNote ? <p className="mt-4 max-w-4xl text-sm leading-7 text-muted-foreground"><span className="font-semibold text-foreground">Read with care: </span>{project.statsNote}</p> : null}
          <p className="mt-3 text-xs text-muted-foreground">{project.scale}{project.reportPages ? ` · ${project.reportPages} Power BI report pages` : ""} · {project.year} · {project.tech.join(", ")}</p>
        </div>
      </section>

      <section id="approach" aria-labelledby="approach-title" className="section-pad scroll-mt-32">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="eyebrow">Context</p>
            <h2 id="approach-title" className="mt-4 text-3xl font-semibold tracking-[-0.04em]">How I approached it</h2>
            <p className="mt-5 leading-8 text-muted-foreground">{project.overview}</p>
            <p className="mt-5 rounded-2xl border border-border/70 bg-card p-5 text-sm leading-7 text-muted-foreground"><span className="font-semibold text-foreground">The challenge: </span>{project.challenge}</p>
          </div>
          <ol className="space-y-3">
            {project.approach.map((item, itemIndex) => (
              <li key={item} className="flex gap-4 rounded-2xl border border-border/70 bg-card p-5">
                <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{itemIndex + 1}</span>
                <p className="text-sm leading-7 text-foreground/85">{item}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="findings" aria-labelledby="findings-title" className="section-pad scroll-mt-32 border-y border-border/70 bg-card/35">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="eyebrow">Findings</p>
            <h2 id="findings-title" className="mt-4 text-3xl font-semibold tracking-[-0.04em]">What the analysis found</h2>
            <p className="mt-5 text-sm leading-7 text-muted-foreground">These are findings from the data, not results a business has reported. Figures use the metric definitions listed under Evidence &amp; definitions.</p>
          </div>
          <ul className="space-y-3">
            {project.outcomes.map((item) => (
              <li key={item} className="flex gap-4 rounded-2xl border border-primary/15 bg-background p-5">
                <span aria-hidden className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-primary/15 text-primary"><Check className="size-4" /></span>
                <p className="text-sm leading-7 text-foreground/85">{item}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="evidence" aria-labelledby="evidence-title" className="section-pad scroll-mt-32">
        <div className="container-shell">
          <p className="eyebrow">Evidence &amp; definitions</p>
          <h2 id="evidence-title" className="mt-4 text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Check the work yourself.</h2>
          <div className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
            <div>
              <h3 className="text-lg font-semibold">Source files</h3>
              <ul className="mt-4 divide-y divide-border/70 rounded-3xl border border-border/70 bg-card">
                {project.evidence.map((item) => (
                  <li key={item.href}>
                    <a href={item.href} target="_blank" rel="noreferrer" className="group flex items-start gap-4 p-5 transition-colors hover:bg-muted/50">
                      <FileCode2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5 break-words text-sm font-semibold text-foreground group-hover:text-primary">{item.label}<ExternalLink className="size-3.5 shrink-0" aria-hidden /></span>
                        <span className="mt-1 block text-sm leading-6 text-muted-foreground">{item.shows}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold">Metric definitions</h3>
              <dl className="mt-4 space-y-3">
                {project.metrics.map((metric) => (
                  <div key={metric.name} className="rounded-2xl border border-border/70 bg-card p-5">
                    <dt className="text-sm font-semibold">{metric.name}</dt>
                    <dd className="mt-1.5 text-sm leading-6 text-muted-foreground">{metric.definition}</dd>
                  </div>
                ))}
              </dl>
              <h3 className="mt-8 text-lg font-semibold">Build details</h3>
              <ul className="mt-4 space-y-2">
                {project.buildHighlights.map((item) => (
                  <li key={item} className="flex gap-3 text-sm leading-7 text-muted-foreground">
                    <span aria-hidden className="mt-[0.7rem] size-1.5 shrink-0 rounded-full bg-primary/70" />{item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="recommendations" aria-labelledby="recommendations-title" className="section-pad scroll-mt-32 border-t border-border/70 bg-card/35">
        <div className="container-shell grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <div>
            <p className="eyebrow">Recommendations</p>
            <h2 id="recommendations-title" className="mt-4 text-3xl font-semibold tracking-[-0.04em]">What I would do next</h2>
            <p className="mt-5 text-sm leading-7 text-muted-foreground">Next steps that follow from the findings, with the limits that apply.</p>
          </div>
          <ol className="grid gap-3">
            {project.recommendations.map((item, itemIndex) => (
              <li key={item} className="flex gap-5 rounded-2xl border border-border/70 bg-background p-5 sm:p-6">
                <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-xl border border-primary/20 bg-primary/8 text-sm font-bold text-primary">{String(itemIndex + 1).padStart(2, "0")}</span>
                <p className="pt-1 text-sm leading-7 text-foreground/85">{item}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <nav aria-label="More case studies" className="pb-20 pt-14 sm:pb-28">
        <div className="container-shell grid gap-4 md:grid-cols-2">
          <Link href={`/projects/${previousProject.slug}`} className="group rounded-3xl border border-border/70 bg-card p-6 transition-colors hover:border-primary/35 sm:p-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground"><ArrowLeft className="size-4" />Previous</span>
            <span className="mt-3 block text-xl font-semibold tracking-[-0.03em] group-hover:text-primary">{previousProject.title}</span>
          </Link>
          <Link href={`/projects/${nextProject.slug}`} className="group rounded-3xl border border-border/70 bg-card p-6 text-right transition-colors hover:border-primary/35 sm:p-8">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-primary">Next case study<ArrowRight className="size-4" /></span>
            <span className="mt-3 block text-xl font-semibold tracking-[-0.03em] group-hover:text-primary">{nextProject.title}</span>
            <span className="mt-2 block text-sm leading-6 text-muted-foreground">{nextProject.headline}</span>
          </Link>
        </div>
        <p className="container-shell mt-6 text-sm text-muted-foreground">
          Questions about this analysis? <Link href="/contact" className="font-semibold text-primary underline-offset-4 hover:underline">Contact Omar</Link> or <a href={project.github} target="_blank" rel="noreferrer" className="font-semibold text-primary underline-offset-4 hover:underline">open the repository <ArrowUpRight className="inline size-3.5" aria-hidden /></a>.
        </p>
      </nav>
    </article>
  );
}
