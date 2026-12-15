import { experiences } from "@/lib/profile";

const from = 2023;
const to = 2027;
const span = (start: number, end: number) => ({ left: `${((start - from) / (to - from)) * 100}%`, width: `${((end - start) / (to - from)) * 100}%` });
/** Fixed at publication; "present" roles run to here. Update it with the copyright year. */
const today = 2026 + 11.5 / 12;

/** Roles drawn to scale, because several of them ran at the same time. */
export function CareerTimeline() {
  return (
    <figure>
      <ol className="space-y-5 lg:space-y-0" aria-label="Roles by date">
        {experiences.map((item) => (
          <li key={`${item.company}-${item.role}`} className="grid gap-x-8 gap-y-2 lg:grid-cols-[19rem_1fr] lg:items-center lg:border-t lg:border-line lg:py-3.5">
            <span className="leading-snug">
              <strong className="font-semibold">{item.role}</strong>
              <span className="block text-[0.95rem] text-muted">{item.company}, {item.period}</span>
            </span>
            <span aria-hidden className="relative block h-6 bg-[linear-gradient(to_right,var(--line)_1px,transparent_1px)] [background-size:25%_100%]">
              <span className={`bar absolute inset-y-0 rounded-r-sm ${item.end === null ? "bg-mark" : "bg-context"} ${item.yearOnly ? "opacity-60" : ""}`} style={span(item.start, item.end ?? today)} />
            </span>
          </li>
        ))}
      </ol>
      <div aria-hidden className="type-data mt-1 grid grid-cols-4 text-[0.95rem] text-muted lg:ml-[21rem]">{[2023, 2024, 2025, 2026].map((year) => <span key={year}>{year}</span>)}</div>
      <figcaption className="mt-4 text-[0.95rem] leading-snug text-muted">Highlighted roles are current. Faded bars are known by year only, so they cover the whole year.</figcaption>
    </figure>
  );
}
