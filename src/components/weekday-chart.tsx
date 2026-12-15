"use client";

import { useState } from "react";

// toLocaleString would load the browser's language data during start-up, about 130 ms on a slow phone.
const withCommas = (value: number) => String(Math.round(value)).replace(/\B(?=(\d{3})+$)/g, ",");

type Row = { day: string; days: number; total: number; perDay: number };

/**
 * The same seven weekdays, two ways of counting. Switching the measure moves the
 * highlight from Sunday to Wednesday, which is the whole finding.
 */
export function WeekdayChart({ rows }: { rows: Row[] }) {
  const [measure, setMeasure] = useState<"perDay" | "total">("perDay");
  const max = Math.max(...rows.map((row) => row[measure]));
  const top = rows.find((row) => row[measure] === max)!;
  const options = [["perDay", "Average per day"], ["total", "Monthly total"]] as const;

  return (
    <div>
      <div role="group" aria-label="How to count bookings" className="js-only mb-5 flex flex-wrap gap-2">
        {options.map(([value, label]) => (
          <button key={value} type="button" className="chip-button" aria-pressed={measure === value} onClick={() => setMeasure(value)}>{label}</button>
        ))}
      </div>
      <ol className="flex h-52 items-end gap-1.5 sm:gap-3" aria-label="Bookings by weekday">
        {rows.map((row) => (
          <li key={row.day} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
            <span className="type-data text-[0.8rem] font-semibold sm:text-[0.95rem]">
              <span className="sr-only">{row.day}: </span>{withCommas(row[measure])}
            </span>
            <span aria-hidden className={`bar mt-1 rounded-t transition-[height,background-color] duration-300 ${row === top ? "bg-mark" : "bg-context"}`} style={{ height: `${(row[measure] / max) * 85}%` }} />
          </li>
        ))}
      </ol>
      <div aria-hidden className="type-data mt-1 flex gap-1.5 border-t border-ink pt-1 text-center text-[0.95rem] sm:gap-3">
        {rows.map((row) => <span key={row.day} className={`min-w-0 flex-1 ${row === top ? "font-bold" : ""}`}>{row.day.slice(0, 3)}</span>)}
      </div>
      <p role="status" className="mt-4 text-[0.95rem] leading-snug text-muted">
        {measure === "perDay"
          ? "Counted per day, Wednesday leads. June 2024 had five Saturdays and Sundays but four of every other weekday."
          : "Counted as a monthly total, Sunday leads, because June 2024 had five of them."}
      </p>
    </div>
  );
}
