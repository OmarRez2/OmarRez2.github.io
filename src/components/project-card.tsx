import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/portfolio-data";

/**
 * Project summary card. The thumbnail shares a view-transition name with the
 * case-study dashboard, so opening a project morphs the preview into place.
 */
export function ProjectCard({ project }: { project: Project }) {
  const cover = project.views[0];
  return (
    <article className="project-card group h-full overflow-hidden rounded-3xl border border-border/70 bg-card transition-[border-color,box-shadow,translate] duration-300 hover:border-primary/35 hover:shadow-xl hover:shadow-primary/5">
      <Link href={`/projects/${project.slug}`} className="flex h-full flex-col focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary">
        <ViewTransition name={`shot-${project.slug}`} share="morph" default="none">
          <div className="relative aspect-video overflow-hidden border-b border-border/70 bg-muted/40">
            <Image src={cover.src} alt={`${project.title}: ${cover.label} dashboard preview`} fill sizes="(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw" className="object-contain" />
          </div>
        </ViewTransition>
        <div className="flex flex-1 flex-col p-5 sm:p-6">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary">
            {project.domain} · {project.team ? "Team project, I led integration" : "Solo project"}
          </p>
          <div className="mt-3 flex items-start justify-between gap-3">
            <h3 className="text-xl font-semibold leading-tight tracking-[-0.025em]">{project.title}</h3>
            <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full border border-border transition-colors duration-300 group-hover:bg-primary group-hover:text-primary-foreground"><ArrowUpRight className="size-4" /></span>
          </div>
          <p className="mt-3 line-clamp-3 text-sm leading-6 text-muted-foreground"><span className="font-semibold text-foreground/80">Question: </span>{project.question}</p>
          <p className="mt-4 rounded-xl bg-muted/70 px-3.5 py-3 text-sm leading-6 text-foreground/90"><span className="block text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Finding</span>{project.headline}</p>
          <ul className="mt-auto flex flex-wrap gap-2 pt-5" aria-label="Tools">
            {project.tech.slice(0, 4).map((item) => <li key={item} className="rounded-full border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground">{item}</li>)}
          </ul>
        </div>
      </Link>
    </article>
  );
}
