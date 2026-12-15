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
  const summaries = projects.map(({ slug, title, domain, finding, scale, tech, views, team }) => (
    { slug, title, domain, finding, scale, tech, views: views.slice(0, 1), team: Boolean(team) }
  ));
  return (
    <>
      <header className="shell pt-14 pb-10 lg:pt-20">
        <h1 className="type-page max-w-[16ch]">Six case studies you can check</h1>
        <p className="mt-5 max-w-[62ch] text-lg text-muted">Each one states the question, my role, what I found and what the data cannot tell you. The notebooks, SQL and Power BI files are public.</p>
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
