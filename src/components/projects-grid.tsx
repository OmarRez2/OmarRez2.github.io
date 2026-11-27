"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ProjectCard } from "@/components/project-card";
import type { Project } from "@/lib/portfolio-data";
import { cn } from "@/lib/utils";

const auditProjects = new Set(["finsight-finance-analysis", "meridian-supply-chain-intelligence", "uber-trips-analytics"]);

// Every project uses Power BI and SQL, so filters focus on what actually differs.
const filters: { label: string; matches: (project: Project) => boolean }[] = [
  { label: "All", matches: () => true },
  { label: "Python", matches: (project) => project.tech.includes("Python") },
  { label: "Data-quality audits", matches: (project) => auditProjects.has(project.slug) },
  { label: "PBIP / TMDL in Git", matches: (project) => project.tech.includes("PBIP") },
  { label: "Team project", matches: (project) => Boolean(project.team) },
];

export function ProjectsGrid({ projects }: { projects: Project[] }) {
  const [active, setActive] = useState(filters[0].label);
  const reduceMotion = useReducedMotion();
  const filter = filters.find((item) => item.label === active) ?? filters[0];
  const visible = useMemo(() => projects.filter(filter.matches), [filter, projects]);

  return (
    <>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects">
        {filters.map((item) => {
          const count = projects.filter(item.matches).length;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => setActive(item.label)}
              aria-pressed={active === item.label}
              className={cn(
                "inline-flex min-h-10 items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                active === item.label
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/35 hover:text-foreground",
              )}
            >
              {item.label}
              <span aria-hidden className={cn("rounded-full px-1.5 text-xs tabular-nums", active === item.label ? "bg-primary-foreground/20" : "bg-muted")}>{count}</span>
            </button>
          );
        })}
      </div>
      <p role="status" className="mt-4 text-sm text-muted-foreground">
        Showing {visible.length} of {projects.length} case studies{active === "All" ? "" : `: ${active}`}.
      </p>

      <motion.div layout={!reduceMotion} className="mt-6 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        <AnimatePresence mode="popLayout" initial={false}>
          {visible.map((project) => (
            <motion.div
              key={project.slug}
              layout={!reduceMotion}
              initial={reduceMotion ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={reduceMotion ? { opacity: 0, transition: { duration: 0 } } : { opacity: 0, scale: 0.96 }}
              transition={{ duration: reduceMotion ? 0 : 0.28, ease: [0.16, 1, 0.3, 1] }}
              data-project={project.slug}
            >
              <ProjectCard project={project} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </>
  );
}
