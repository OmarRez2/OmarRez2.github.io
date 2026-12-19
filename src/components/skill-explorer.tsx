import { Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChartNoAxesColumn, CodeXml, Database, PanelsTopLeft, Plus } from "lucide-react";
import { otherSkills, skillGroups } from "@/lib/profile";
import { projectBySlug } from "@/lib/projects";

const icons = [ChartNoAxesColumn, PanelsTopLeft, Database, CodeXml];

/** Native radio navigation and disclosures keep all evidence available without scripts. */
export function SkillExplorer() {
  return (
    <>
      <fieldset className="grid min-w-0 grid-cols-2 gap-2 md:grid-cols-4">
        <legend className="sr-only">Skill area</legend>
        {skillGroups.map(({ title, example, contribution, skills, tools }, index) => {
          const Icon = icons[index];
          const project = projectBySlug(example)!;
          const view = project.views[0];
          return (
            <Fragment key={title}>
              <label className="skill-choice">
                <input className="sr-only" type="radio" name="area" value={title} defaultChecked={index === 0} />
                <Icon aria-hidden size={20} className="shrink-0" />
                {title}
              </label>
              <div className="skill-panel col-span-full order-last mt-5 items-start gap-7 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
                <div>
                  <h3 className="sr-only">{title}</h3>
                  {skills.map(({ name, projects }) => (
                    <details key={name} className="disclosure group border-t border-line last:border-b">
                      <summary className="flex min-h-12 items-center justify-between gap-4 py-2 font-semibold hover:text-link">
                        {name}
                        <Plus aria-hidden size={18} className="shrink-0 group-open:rotate-45" />
                      </summary>
                      <div className="flex flex-wrap gap-x-5 pb-2">
                        {projects.map((slug) => (
                          <Link key={slug} href={`/projects/${slug}/`} prefetch={false}
                            className="link inline-flex min-h-11 items-center text-base">
                            {projectBySlug(slug)!.shortTitle}
                          </Link>
                        ))}
                      </div>
                    </details>
                  ))}
                  {tools && <p className="border-t border-line pt-4 text-muted">{tools}</p>}
                </div>
                <Link className="skill-example group grid gap-3 rounded-lg border border-line bg-surface p-4 sm:grid-cols-[1fr_1.2fr] sm:items-center lg:grid-cols-1"
                  href={`/projects/${example}/`} prefetch={false}>
                  <Image src={view.src} width={view.width} height={view.height} alt=""
                    sizes="(min-width: 640px) 500px, 90vw" className="w-full rounded-sm" />
                  <div>
                    <span className="type-sub flex items-center justify-between gap-2 group-hover:text-link">
                      {project.shortTitle}<ArrowUpRight aria-hidden size={22} />
                    </span>
                    <p className="mt-2 text-base text-muted">{contribution}</p>
                  </div>
                </Link>
              </div>
            </Fragment>
          );
        })}
      </fieldset>
      <details className="disclosure group mt-7 border-t border-line">
        <summary className="flex min-h-14 items-center justify-between font-semibold">
          More tools and experience <Plus aria-hidden size={18} className="group-open:rotate-45" />
        </summary>
        <ul className="grid gap-x-12 gap-y-4 sm:grid-cols-2">
          {otherSkills.map(({ name, source }) => (
            <li key={name}>{name}<span className="block text-base text-muted">{source}</span></li>
          ))}
        </ul>
      </details>
    </>
  );
}
