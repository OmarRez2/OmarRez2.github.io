import type { Metadata } from "next";
import { Kpi } from "@/components/kpi";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { DashboardViewer } from "@/components/dashboard-viewer";
import { FindingChart, MonthlyRevenueChart } from "@/components/finding-chart";
import { jsonLd, pageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/profile";
import { projectBySlug, projects } from "@/lib/projects";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const project = projectBySlug((await params).slug);
  if (!project) return {};
  return pageMetadata({
    title: project.title,
    description: project.description,
    path: `/projects/${project.slug}/`,
    image: `/images/social/${project.slug}.jpg`,
    imageAlt: `${project.title}: ${project.finding}`,
  });
}

const sections = [
  { id: "finding", label: "The finding" },
  { id: "context", label: "Question and role" },
  { id: "method", label: "Method" },
  { id: "results", label: "Results" },
  { id: "evidence", label: "Evidence" },
  { id: "limits", label: "Limits" },
];

const external = { target: "_blank", rel: "noreferrer" } as const;

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="border-t border-line py-12 first:border-t-0 first:pt-0 lg:py-16">
      <h2 className="type-section mb-7">{title}</h2>
      {children}
    </section>
  );
}

function List({ items }: { items: string[] }) {
  return (
    <ul className="max-w-[68ch] list-disc space-y-3 pl-5 marker:text-context">
      {items.map((item) => <li key={item} className="pl-1">{item}</li>)}
    </ul>
  );
}

function Rows({ rows, wide }: { rows: { key: string; term: ReactNode; text: string }[]; wide?: boolean }) {
  return (
    <dl className="max-w-4xl border-t border-ink">
      {rows.map((row) => (
        <div key={row.key} className={`grid gap-x-8 border-b border-line py-3 ${wide ? "sm:grid-cols-[17rem_1fr]" : "sm:grid-cols-[15rem_1fr]"}`}>
          <dt className="font-semibold">{row.term}</dt>
          <dd className="text-muted">{row.text}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function ProjectPage({ params }: Props) {
  const project = projectBySlug((await params).slug);
  if (!project) notFound();
  const navigation = project.recording ? [{ id: "power-bi", label: "Power BI tour" }, ...sections] : sections;
  const next = projects[(projects.indexOf(project) + 1) % projects.length];
  const url = `${siteUrl}/projects/${project.slug}/`;
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CreativeWork",
        "@id": url,
        url,
        name: project.title,
        abstract: project.finding,
        description: project.description,
        image: `${siteUrl}${project.views[0].src}`,
        keywords: project.tech.join(", "),
        author: { "@type": "Person", "@id": `${siteUrl}/#omar`, name: "Omar Rezk" },
        isBasedOn: project.github,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Projects", item: `${siteUrl}/projects/` },
          { "@type": "ListItem", position: 2, name: project.title, item: url },
        ],
      },
    ],
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(structured)} />
      <header className="shell grid grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-8 pt-8 pb-14 lg:grid-cols-[1fr_1.35fr] lg:pt-12 lg:pb-20">
        <div>
          <nav aria-label="Breadcrumb"><Link href="/projects/" className="link inline-flex min-h-11 items-center">All projects</Link></nav>
          <h1 className="type-section mt-2">{project.title}</h1>
          <p className="mt-5 text-xl leading-snug font-medium">{project.finding}</p>
          <p className="mt-5 max-w-[56ch] text-muted">{project.description}</p>
          <div className="mt-7 flex flex-wrap gap-3">
            {project.recording && <a href="#power-bi" className="btn btn-primary">Watch Power BI tour</a>}
            {project.liveUrl && <a href={project.liveUrl} {...external} className="btn btn-quiet">Meridian web demo</a>}
            <a href={project.github} {...external} className={`btn ${project.liveUrl ? "btn-quiet" : "btn-primary"}`}>View on GitHub</a>
          </div>
        </div>
        <DashboardViewer slug={project.slug} title={project.title} views={project.views} />
      </header>

      <div className="border-y border-line bg-surface">
        <dl className="shell grid grid-cols-2 gap-x-8 gap-y-6 py-8 lg:grid-cols-4">
          {project.stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse justify-end">
              <dt className="mt-1 max-w-[24ch] text-[0.95rem] leading-snug text-muted">{stat.label}</dt>
              <dd className="type-data text-[1.75rem] leading-tight font-bold sm:text-3xl"><Kpi value={stat.value} /></dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="shell grid gap-x-16 py-14 lg:grid-cols-[13rem_minmax(0,1fr)] lg:py-20">
        <nav aria-label="Case study sections" className="max-lg:hidden">
          <ul className="sticky top-28 border-l border-line">
            {navigation.map((section) => (
              <li key={section.id}>
                <a href={`#${section.id}`} className="-ml-px flex min-h-11 items-center border-l-2 border-transparent pl-4 text-muted hover:border-ink hover:text-ink">{section.label}</a>
              </li>
            ))}
          </ul>
        </nav>

        <div className="min-w-0">
          {project.recording && (
            <Section id="power-bi" title="Inside the Power BI report">
              <figure className="on-studio overflow-hidden rounded-xl bg-studio text-studio-text">
                <figcaption className="flex flex-wrap justify-between gap-x-4 px-5 py-4 font-semibold">
                  <span>Supply chain performance</span>
                  <span className="type-data text-studio-muted">Recorded tour · 1 min · Silent</span>
                </figcaption>
                <video className="aspect-video w-full" controls playsInline preload="none" width="1920" height="1080"
                  poster="/images/projects/wwi-tour.webp" src={project.recording} aria-label="Recorded Power BI dashboard tour" aria-describedby="tour-description" />
              </figure>
              <p id="tour-description" className="mt-5 max-w-[68ch]">
                The tour filters the executive overview to 2015, then clears the filter to compare all years.
                It follows purchase orders to Fabrikam and Litware, checks individual items for losses and
                ends with the relationships between the six fact tables and their shared dimensions.
              </p>
              <p className="mt-3 text-base text-muted">{project.views[0].note} <a href={project.recording} className="link">Open MP4</a></p>
            </Section>
          )}
          <Section id="finding" title="The finding">
            <div className="max-w-3xl"><FindingChart project={project} /></div>
            {project.chart === "wwi" ? <div className="mt-14 max-w-3xl"><MonthlyRevenueChart source={project.chartSource} /></div> : null}
          </Section>

          <Section id="context" title="Question and role">
            <div className="grid max-w-5xl gap-x-12 gap-y-8 md:grid-cols-2">
              <div>
                <h3 className="type-sub">The business question</h3>
                <p className="mt-2">{project.question}</p>
                <p className="mt-4 text-muted">{project.context}</p>
              </div>
              <div>
                <h3 className="type-sub">My contribution</h3>
                <p className="mt-2">{project.role}</p>
                <dl className="mt-5 [&>div]:flex [&>div]:justify-between [&>div]:gap-6 [&>div]:border-t [&>div]:border-line [&>div]:py-2 [&_dd]:text-right">
                  <div><dt className="text-muted">Data</dt><dd>{project.scale}</dd></div>
                  {project.reportPages ? <div><dt className="text-muted">Power BI</dt><dd>{project.reportPages} report pages</dd></div> : null}
                  <div><dt className="text-muted">Tools</dt><dd>{project.tech.join(", ")}</dd></div>
                </dl>
              </div>
            </div>
            {project.team ? (
              <div className="mt-12 max-w-4xl">
                <h3 className="type-sub mb-3">Who did what</h3>
                <Rows rows={project.team.credits.map((credit) => ({ key: credit.name, term: credit.name, text: credit.work }))} />
                <p className="mt-3 text-[0.95rem] text-muted">{project.team.note} <a href={project.team.href} {...external} className="link">See the team table in the repository</a></p>
              </div>
            ) : null}
          </Section>

          <Section id="method" title="How it was built">
            <ol className="max-w-[68ch] list-decimal space-y-3 pl-6 marker:font-semibold">
              {project.approach.map((item) => <li key={item} className="pl-1">{item}</li>)}
            </ol>
            <div className="mt-12 max-w-4xl">
              <h3 className="type-sub">{project.snippet.title}</h3>
              <p className="mt-2 max-w-[68ch] text-muted">{project.snippet.why}</p>
              <div tabIndex={0} role="region" aria-label={`SQL: ${project.snippet.title}`} className="on-studio mt-4 overflow-x-auto rounded-md bg-studio p-5 text-studio-text">
                <pre className="font-mono text-[0.85rem] leading-relaxed"><code>{project.snippet.code}</code></pre>
              </div>
              <a href={project.snippet.href} {...external} className="link mt-1 inline-flex min-h-11 items-center">Open the full SQL file</a>
            </div>
            <h3 className="type-sub mt-10 mb-4">Technical details</h3>
            <List items={project.build} />
          </Section>

          <Section id="results" title="What the data showed, and what I would do">
            <h3 className="type-sub mb-4">Findings</h3>
            <List items={project.findings} />
            <h3 className="type-sub mt-10 mb-4">Recommendations</h3>
            <List items={project.recommendations} />
            <p className="mt-8 max-w-[68ch] text-muted">These are findings from the data, not results a business has reported.</p>
          </Section>

          <Section id="evidence" title="Check the work yourself">
            <Rows wide rows={project.evidence.map((item) => ({ key: item.href, term: <a href={item.href} {...external} className="link">{item.label}</a>, text: item.shows }))} />
            <h3 className="type-sub mt-12 mb-3">How each number is defined</h3>
            <Rows wide rows={project.metrics.map((metric) => ({ key: metric.name, term: metric.name, text: metric.definition }))} />
          </Section>

          <Section id="limits" title="What this data cannot tell you">
            <List items={project.limits} />
          </Section>
        </div>
      </div>

      <nav aria-label="Next project" className="border-t border-line bg-surface">
        <div className="shell py-12">
          <p className="text-muted">Next case study</p>
          <Link href={`/projects/${next.slug}/`} className="type-section mt-1 inline-block hover:underline hover:decoration-2 hover:underline-offset-8">{next.title}</Link>
          <p className="mt-3 max-w-[60ch] text-lg text-muted">{next.finding}</p>
        </div>
      </nav>
    </article>
  );
}
