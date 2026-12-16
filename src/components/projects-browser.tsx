"use client";

import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { startTransition, useState, ViewTransition } from "react";
import type { Project } from "@/lib/projects";

export type ProjectSummary = Pick<Project, "slug" | "title" | "domain" | "finding" | "question" | "scale" | "tech" | "views"> & { team: boolean };

const filters: { name: string; match: (project: ProjectSummary) => boolean }[] = [
  { name: "All", match: () => true },
  { name: "Python", match: (project) => project.tech.includes("Python") },
  { name: "SQL Server", match: (project) => project.tech.includes("SQL Server") },
  { name: "Solo projects", match: (project) => !project.team },
  { name: "Team project", match: (project) => project.team },
];

export function ProjectsBrowser({ projects }: { projects: ProjectSummary[] }) {
  const [filter, setFilter] = useState("All");
  const match = filters.find((item) => item.name === filter)!.match;
  const visible = projects.filter(match);

  // Feature the middle story when the remaining studies would leave an orphan.
  const featureIndex = visible[0]?.team ? (visible.length % 2 ? -1 : 3) : (visible.length % 2 ? 0 : -1);

  return (
    <div>
      <div role="group" aria-label="Filter projects" className="js-only flex flex-wrap gap-2">
        {filters.map((item) => (
          <button key={item.name} type="button" aria-pressed={filter === item.name} onClick={() => startTransition(() => setFilter(item.name))} className="chip-button">
            {item.name} <span className="type-data opacity-75">{projects.filter(item.match).length}</span>
          </button>
        ))}
      </div>
      <p role="status" className="sr-only">{`Showing ${visible.length} of ${projects.length} case studies: ${filter}.`}</p>

      <div className="mt-7 grid gap-x-10 gap-y-12 lg:grid-cols-2">
        {visible.map((project, index) => {
          const lead = project.team;
          const wide = lead || index === featureIndex;
          const shot = project.views[0];
          const tools = project.tech.filter((tool) => ["Power BI", "SQL Server", "SQL", "Python", "Excel"].includes(tool));
          return (
            <ViewTransition key={project.slug} default="none" update="auto">
              <article data-project={project.slug} className={`showcase group relative min-w-0 ${wide ? "grid items-center gap-7 rounded-xl p-5 sm:p-8 lg:col-span-2 lg:gap-10" : "flex flex-col gap-5"} ${lead ? "on-studio bg-studio text-studio-text lg:grid-cols-[1fr_1.4fr]" : wide ? "border border-line bg-surface lg:grid-cols-[1.4fr_1fr]" : ""}`}>
                <ViewTransition name={`shot-${project.slug}`} share="morph" default="none">
                  <div className={`relative overflow-hidden rounded-md border border-line bg-context-soft ${lead ? "lg:order-last" : ""}`} style={{ aspectRatio: `${shot.width} / ${shot.height}` }}>
                    <Image src={shot.src} alt={`${project.title} dashboard, ${shot.label} page`} fill preload={index === 0} sizes={wide ? "(max-width: 1024px) 100vw, 760px" : "(max-width: 1024px) 100vw, 600px"} className="object-contain" />
                  </div>
                </ViewTransition>
                <div className="flex flex-1 flex-col">
                  <p className={`type-data font-semibold ${lead ? "text-accent" : "text-muted"}`}>
                    {lead ? "DEPI graduation project · Team lead" : project.domain}
                  </p>
                  <h3 className={`mt-2 ${lead ? "type-section" : "type-finding"}`}>
                    <Link href={`/projects/${project.slug}/`} className="after:absolute after:inset-0">
                      {project.title}
                    </Link>
                  </h3>
                  <p className={`mt-4 text-base leading-snug ${lead ? "text-studio-muted" : "text-muted"}`}>{project.question}</p>
                  <p className="mt-3 mb-5 text-lg leading-snug font-medium">{project.finding}</p>
                  <span aria-hidden className={`mb-5 flex items-center gap-2 text-base font-semibold tracking-normal ${lead ? "text-accent" : "text-link"}`}>Read case study <ArrowUpRight size={19} /></span>
                  <p className={`type-data mt-auto flex flex-wrap justify-between gap-x-4 border-t pt-3 text-base ${lead ? "border-studio-line text-studio-muted" : "border-line text-muted"}`}>
                    <span>{project.scale}</span><span>{tools.join(" · ")}</span>
                  </p>
                </div>
              </article>
            </ViewTransition>
          );
        })}
      </div>
    </div>
  );
}
