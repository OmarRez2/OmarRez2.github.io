"use client";

import Image from "next/image";
import Link from "next/link";
import { startTransition, useState, ViewTransition } from "react";
import type { Project } from "@/lib/projects";

export type ProjectSummary = Pick<Project, "slug" | "title" | "domain" | "finding" | "scale" | "tech" | "views"> & { team: boolean };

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

      <div className="mt-10 grid gap-x-10 gap-y-16 lg:grid-cols-2">
        {visible.map((project, index) => {
          const lead = index === 0 && filter === "All";
          // A project left alone in the last row takes the full width instead of leaving a hole.
          const wide = lead || (index === visible.length - 1 && (visible.length - (filter === "All" ? 1 : 0)) % 2 === 1);
          return (
            <ViewTransition key={project.slug} default="none" update="auto">
              <article data-project={project.slug} className={`group relative ${wide ? "grid items-center gap-x-10 gap-y-5 lg:col-span-2 lg:grid-cols-[1.45fr_1fr]" : "flex flex-col gap-5"}`}>
                <ViewTransition name={`shot-${project.slug}`} share="morph" default="none">
                  <div className="relative overflow-hidden rounded-md border border-line bg-context-soft" style={{ aspectRatio: `${project.views[0].width} / ${project.views[0].height}` }}>
                    <Image src={project.views[0].src} alt={`${project.title} dashboard, ${project.views[0].label} page`} fill preload={lead} sizes={wide ? "(max-width: 1024px) 100vw, 760px" : "(max-width: 1024px) 100vw, 600px"} className="object-cover object-top" />
                  </div>
                </ViewTransition>
                <div>
                  <p className="text-muted">{project.domain}{project.team ? ", team project" : ""}</p>
                  <h3 className={lead ? "type-section mt-1" : "type-sub mt-1 !text-[1.5rem]"}>
                    <Link href={`/projects/${project.slug}/`} className="after:absolute after:inset-0 group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">{project.title}</Link>
                  </h3>
                  <p className="mt-3 max-w-[58ch] text-lg leading-snug">{project.finding}</p>
                  <p className="type-data mt-4 text-[0.95rem] text-muted">{project.scale}</p>
                  <p className="type-data text-[0.95rem] text-muted">{project.tech.slice(0, 5).join(", ")}</p>
                </div>
              </article>
            </ViewTransition>
          );
        })}
      </div>
    </div>
  );
}
