import { ArrowUpRight, Award, ChevronDown } from "lucide-react";
import Link from "next/link";
import { Kpi } from "./kpi";
import { experiences } from "@/lib/profile";

export function CareerTimeline({ detailed = false }: { detailed?: boolean }) {
  return (
    <ol aria-label="Roles by date">
      {experiences.map((item) => (
        <li key={item.company} id={detailed && item.impact ? "eyouth" : undefined} className="career-step relative grid gap-x-10 gap-y-1 pb-7 pl-7 last:pb-0 md:grid-cols-[11rem_1fr] md:pl-0">
          <div className="type-data text-base text-muted md:pt-1">
            {item.period}
            <span className="ml-2 font-semibold text-ink md:mt-1 md:ml-0 md:block">{item.track}</span>
          </div>
          <article className={detailed ? "pb-3" : "grid items-baseline gap-x-4 lg:grid-cols-2"}>
            <h3 className={detailed ? "type-finding" : "type-sub"}>{item.role}</h3>
            <p className="mt-1 font-semibold">
              {item.companyUrl ? <a href={item.companyUrl} target="_blank" rel="noreferrer" className="link">{item.company}</a> : item.company}
              {item.location && <span className="font-normal text-muted"> · {item.location}</span>}
            </p>
            {detailed && (
              <>
                <p className="mt-3 max-w-[62ch]">{item.summary}</p>
                {item.impact && (
                  <section aria-label="eYouth teaching impact" className="mt-5 rounded-lg border border-line bg-paper p-4 sm:p-5">
                    <h4 className="flex items-start gap-2 font-semibold leading-snug">
                      <Award aria-hidden className="mt-0.5 size-5 shrink-0" />
                      Digital Egypt Cubs Initiative (DECI) 2026
                    </h4>
                    <dl className="my-4 grid grid-cols-3 gap-2 border-y border-line py-4">
                      {[
                        ["Students", item.impact.students],
                        ["Sessions", item.impact.sessions],
                        ["Average rating", item.impact.rating],
                      ].map(([label, value]) => (
                        <div key={label} className="flex flex-col-reverse justify-end gap-1">
                          <dt className="type-data text-[0.94rem] leading-tight text-muted">{label}</dt>
                          <dd className="type-data text-xl font-bold sm:text-3xl"><Kpi value={value} /></dd>
                        </div>
                      ))}
                    </dl>
                    <p className="text-base">eYouth recognised my work teaching and mentoring students in the programme.</p>
                    <div className="mt-1 flex flex-wrap gap-x-5 text-base">
                      <Link className="link inline-flex min-h-11 items-center" href={`/certificates/#${item.impact.id}`}>Certificate of Appreciation</Link>
                      <a href={item.impact.report} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center gap-1">
                        View my 2026 impact report <ArrowUpRight aria-hidden size={16} />
                      </a>
                    </div>
                  </section>
                )}
                <details className="disclosure group mt-2 border-b border-line">
                  <summary className="flex min-h-12 items-center justify-between gap-2 text-base font-semibold text-link">
                    Responsibilities<span className="sr-only"> at {item.company}</span>
                    <ChevronDown aria-hidden size={18} className="transition-transform group-open:rotate-180" />
                  </summary>
                  <ul className="max-w-[63ch] list-disc space-y-2 pt-1 pb-5 pl-5 text-muted marker:text-context">
                    {item.highlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                  </ul>
                </details>
              </>
            )}
          </article>
        </li>
      ))}
    </ol>
  );
}
