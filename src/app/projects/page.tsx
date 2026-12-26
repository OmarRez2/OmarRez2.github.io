import type { Metadata } from "next";
import { ProjectsBrowser } from "@/components/projects-browser";
import { pageMetadata } from "@/lib/metadata";
import { contact } from "@/lib/profile";
import { projects } from "@/lib/projects";

export const metadata: Metadata = pageMetadata({
  title: "Projects",
  description: "Six analytics case studies by Omar Rezk in supply chain, finance, transport, lending, sales and retail, with SQL, Python and Power BI files to inspect.",
  path: "/projects/",
});

const elsewhere = [
  { title: "GitHub", note: "Every repository behind these case studies", href: contact.github },
  { title: "Kaggle", note: "Exploratory analysis and machine learning notebooks", href: contact.kaggle },
  { title: "Tesla Stock EDA and Prediction", note: "My Kaggle notebook, in Python with machine learning", href: "https://www.kaggle.com/code/omarrezk/tesla-stock-eda-prediction" },
];

export default function ProjectsPage() {
  const summaries = projects.map(({ slug, title, domain, finding, question, scale, tech, views, team }) => (
    { slug, title, domain, finding, question, scale, tech, views: views.slice(0, 1), team: Boolean(team) }
  ));
  return (
    <>
      <header className="shell grid items-end gap-x-14 gap-y-4 pt-10 pb-8 lg:grid-cols-2 lg:pt-14">
        <h1 className="type-page">Projects</h1>
        <p className="max-w-[52ch] text-lg text-muted">Six case studies across more than a million public records. Trace each finding from the dashboard back to the source files and analysis.</p>
      </header>
      <section className="shell pb-20 lg:pb-28">
        <h2 className="sr-only">Case studies</h2>
        <ProjectsBrowser projects={summaries} />
      </section>
      <section className="border-t border-line bg-surface">
        <div className="shell grid gap-x-16 gap-y-6 py-14 lg:grid-cols-[1fr_1.7fr] lg:py-20">
          <h2 className="type-section">More notebooks and code</h2>
          <ul className="border-t border-ink">
            {elsewhere.map((item) => (
              <li key={item.title} className="border-b border-line py-4">
                <a href={item.href} target="_blank" rel="noreferrer" className="link inline-flex min-h-8 items-center text-lg">{item.title}</a>
                <p className="text-muted">{item.note}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
