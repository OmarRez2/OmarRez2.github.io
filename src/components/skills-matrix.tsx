import Link from "next/link";
import { otherSkills, skillGroups } from "@/lib/profile";
import { projects } from "@/lib/projects";

/**
 * Skills against projects. On wide screens it is a dot matrix; on phones each row
 * lists the project names instead. No self-assigned scores: the links are the proof.
 */
export function SkillsMatrix() {
  return (
    <div>
      <table className="block w-full md:table md:border-collapse">
        <caption className="sr-only">Skills and the case studies that use them</caption>
        <thead className="hidden md:table-header-group">
          <tr>
            <th scope="col" className="w-[34%] pb-3 text-left font-semibold">Skill</th>
            {projects.map((project) => <th key={project.slug} scope="col" className="px-2 pb-3 text-center align-bottom text-[0.95rem] leading-tight font-semibold [font-stretch:88%]">{project.shortTitle}</th>)}
          </tr>
        </thead>
        {skillGroups.map((group) => (
          <tbody key={group.title} className="block md:table-row-group">
            <tr className="block border-b border-ink md:table-row"><th scope="colgroup" colSpan={projects.length + 1} className="type-sub block pt-9 pb-2 text-left md:table-cell">{group.title}</th></tr>
            {group.skills.map((skill) => (
              <tr key={skill.name} className="flex flex-wrap items-baseline gap-x-3 border-b border-line py-2 md:table-row md:py-0">
                <th scope="row" className="block w-full text-left font-medium md:table-cell md:w-auto md:py-2">{skill.name}</th>
                {projects.map((project) => {
                  const used = skill.projects.includes(project.slug);
                  return (
                    <td key={project.slug} className={`${used ? "block" : "hidden"} text-center md:table-cell md:p-0`}>
                      {used ? (
                        <Link href={`/projects/${project.slug}/`} title={`${skill.name} in ${project.shortTitle}`} className="group inline-flex min-h-8 items-center text-[0.95rem] text-link underline underline-offset-4 md:grid md:min-h-11 md:w-full md:place-items-center md:hover:bg-context-soft">
                          <span className="md:sr-only">{project.shortTitle}</span>
                          <span aria-hidden className="swatch hidden size-3.5 rounded-full bg-ink group-hover:bg-mark md:block" />
                        </Link>
                      ) : null}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        ))}
      </table>
      <h3 className="type-sub mt-14">Also on my CV, without a public project to inspect</h3>
      <ul className="mt-4 grid gap-x-12 sm:grid-cols-2">
        {otherSkills.map((skill) => (
          <li key={skill.name} className="border-t border-line py-3 leading-snug">{skill.name} <span className="block text-[0.95rem] text-muted">From: {skill.source}</span></li>
        ))}
      </ul>
    </div>
  );
}
