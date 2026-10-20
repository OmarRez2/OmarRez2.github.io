import Link from "next/link";
import { projectBySlug, projects, skillGroups, type Skill } from "@/lib/portfolio-data";
import { cn } from "@/lib/utils";

function hasProjectEvidence(skill: Skill) {
  return Boolean(skill.projects?.length);
}

function EvidenceDot({ skill }: { skill: Skill }) {
  return (
    <span
      aria-hidden
      className={cn(
        "size-2 shrink-0 rounded-full",
        hasProjectEvidence(skill) ? "bg-primary" : "border border-muted-foreground/70",
      )}
    />
  );
}

export function SkillsLegend({ className }: { className?: string }) {
  return (
    <p className={cn("flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground", className)}>
      <span className="inline-flex items-center gap-2"><span aria-hidden className="size-2 rounded-full bg-primary" />Used in a published case study</span>
      <span className="inline-flex items-center gap-2"><span aria-hidden className="size-2 rounded-full border border-muted-foreground/70" />From my CV, roles, or training</span>
    </p>
  );
}

/** Compact grouped chips for the home page. */
export function SkillsSummary() {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {skillGroups.map((group) => (
        <div key={group.title} className="reveal rounded-3xl border border-border/70 bg-background/75 p-6 transition hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5">
          <h3 className="font-semibold tracking-[-0.02em]">{group.title}</h3>
          <ul className="mt-5 flex flex-wrap gap-2" aria-label={`${group.title} skills`}>
            {group.skills.map((skill) => (
              <li key={skill.name} className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
                <EvidenceDot skill={skill} />
                {skill.name}
                <span className="sr-only">{hasProjectEvidence(skill) ? " (used in a case study)" : " (from CV, roles, or training)"}</span>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

const evidenceLink = "rounded-full border border-primary/25 bg-primary/8 px-2.5 py-0.5 text-[11px] font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground";

/** Full skills table: every skill names the case studies or source that support it. */
export function SkillsMatrix() {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {skillGroups.map((group, index) => (
        <section key={group.title} aria-labelledby={`skill-group-${index}`} className="reveal rounded-3xl border border-border/70 bg-background p-6 sm:p-7">
          <h3 id={`skill-group-${index}`} className="text-lg font-semibold tracking-[-0.02em]">{group.title}</h3>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{group.summary}</p>
          <dl className="mt-5 divide-y divide-border/70 border-t border-border/70">
            {group.skills.map((skill) => (
              <div key={skill.name} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-2.5 sm:justify-between">
                <dt className="flex items-center gap-2.5 text-sm font-semibold">
                  <EvidenceDot skill={skill} />
                  {skill.name}
                </dt>
                <dd className="flex flex-wrap gap-1.5 sm:justify-end">
                  {skill.projects?.length === projects.length ? (
                    <Link href="/projects" className={evidenceLink}>All {projects.length} case studies</Link>
                  ) : skill.projects?.map((slug) => {
                    const project = projectBySlug(slug);
                    return project ? (
                      <Link
                        key={slug}
                        href={`/projects/${slug}`}
                        className={evidenceLink}
                      >
                        {project.shortTitle}
                      </Link>
                    ) : null;
                  })}
                  {skill.source ? (
                    <span className="rounded-full border border-border px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground">{skill.source}</span>
                  ) : null}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}
