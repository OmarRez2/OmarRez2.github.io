import { ChevronDown } from "lucide-react";
import { experiences } from "@/lib/profile";

export function CareerTimeline({ detailed = false }: { detailed?: boolean }) {
  return (
    <ol aria-label="Roles by date">
      {experiences.map((item) => (
        <li key={item.company} className="career-step relative grid gap-x-10 gap-y-1 pb-7 pl-7 last:pb-0 md:grid-cols-[11rem_1fr] md:pl-0">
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
