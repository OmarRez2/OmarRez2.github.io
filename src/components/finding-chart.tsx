import type { ReactNode } from "react";
import data from "@/lib/chart-data.json";
import type { Project } from "@/lib/projects";
import { WeekdayChart } from "./weekday-chart";

/**
 * Native charts drawn from src/lib/chart-data.json, which scripts/verify-claims.py
 * computes from the public source files. One highlighted mark carries the finding;
 * everything else is context. Every chart has a table and a link to its source.
 */

const money = (value: number) => `$${Math.round(value).toLocaleString("en-US")}`;
const count = (value: number) => value.toLocaleString("en-US");

function Frame({ title, source, table, note, children }: {
  title: string;
  source: Project["chartSource"];
  table: ReactNode;
  note?: string;
  children: ReactNode;
}) {
  return (
    <figure className="min-w-0">
      <figcaption className="mb-5 font-semibold leading-snug">{title}</figcaption>
      {children}
      {note ? <p className="mt-4 max-w-[62ch] text-[0.95rem] leading-snug text-muted">{note}</p> : null}
      <div className="mt-4 flex flex-wrap items-start gap-x-6 gap-y-1 text-[0.95rem]">
        <details className="disclosure min-w-0 open:w-full">
          <summary className="link inline-flex min-h-11 items-center">View as table</summary>
          <div className="mt-1 max-h-80 overflow-auto" tabIndex={0} role="region" aria-label={`Table: ${title}`}>{table}</div>
        </details>
        <a className="link inline-flex min-h-11 items-center" href={source.href} target="_blank" rel="noreferrer">
          Source: {source.label}
        </a>
      </div>
    </figure>
  );
}

function Table({ head, rows }: { head: string[]; rows: (string | number)[][] }) {
  return (
    <table className="data-table type-data">
      <thead><tr>{head.map((cell, i) => <th key={cell} scope="col" className={i ? "num" : undefined}>{cell}</th>)}</tr></thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row[0]}>
            {row.map((cell, i) => i ? <td key={i} className="num">{cell}</td> : <th key={i} scope="row" className="font-normal">{cell}</th>)}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function LossChart(props: Pick<Project, "chartTitle" | "chartSource">) {
  const { masks, others, total } = data.wwiLosses;
  const rows = [
    ...masks.map((mask) => ({ ...mask, hot: true })),
    { label: `All ${others.count} other items together`, value: others.value, hot: false },
  ];
  const max = Math.max(...rows.map((row) => row.value));
  return (
    <Frame
      title={props.chartTitle}
      source={props.chartSource}
      note={`Total: ${money(total)}. The largest loss on any other single item is ${money(others.largest)}.`}
      table={<Table head={["Item", "Gross loss", "Share"]} rows={rows.map((row) => [row.label, money(row.value), `${((row.value / total) * 100).toFixed(1)}%`])} />}
    >
      <ul className="space-y-3" aria-label="Gross loss by item">
        {rows.map((row) => (
          <li key={row.label}>
            <span className="flex justify-between gap-4 text-[0.95rem] leading-tight">
              <span>{row.label}</span>
              <span className="type-data font-semibold">{money(row.value)}</span>
            </span>
            <span aria-hidden className={`bar mt-1.5 block h-4 rounded-r ${row.hot ? "bg-mark" : "bg-context"}`} style={{ width: `${(row.value / max) * 100}%` }} />
          </li>
        ))}
      </ul>
    </Frame>
  );
}

function LedgerChart(props: Pick<Project, "chartTitle" | "chartSource">) {
  const ledger = data.finsightLedger;
  const share = (ledger.early / ledger.clean) * 100;
  const rows: [string, string][] = [
    ["Raw rows", count(ledger.raw)],
    ["Exact duplicates removed", `−${ledger.exactDuplicates}`],
    ["Conflicting duplicate resolved", `−${ledger.conflict}`],
    ["Unique transactions kept", count(ledger.clean)],
  ];
  return (
    <Frame
      title={props.chartTitle}
      source={props.chartSource}
      note={`Also kept as recorded: ${ledger.missingFees} missing fees and ${ledger.negative} negative amounts.`}
      table={<Table head={["Step", "Rows"]} rows={[...rows, ["Dated before registration, flagged", count(ledger.early)]]} />}
    >
      <dl className="type-data">
        {rows.map(([label, value], index) => (
          <div key={label} className={`flex justify-between gap-4 py-2 ${index === rows.length - 1 ? "border-t-2 border-ink font-bold" : "border-t border-line"}`}>
            <dt>{label}</dt><dd className="font-semibold">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="bar-stack mt-4 flex h-12 gap-0.5" role="img" aria-label={`${share.toFixed(1)}% of kept transactions are flagged because they are dated before registration`}>
        <span className="bar rounded-l bg-mark" style={{ width: `${share}%` }} />
        <span className="bar flex-1 rounded-r bg-context-soft" />
      </div>
      <p className="type-data mt-2 flex items-baseline justify-between gap-4 text-[0.95rem] leading-snug">
        <span><strong>{count(ledger.early)} flagged</strong> ({share.toFixed(1)}%)</span>
        <span className="text-right text-muted">{count(ledger.clean - ledger.early)} with valid dates</span>
      </p>
    </Frame>
  );
}

function GradeChart(props: Pick<Project, "chartTitle" | "chartSource">) {
  const grades = data.bankGrades;
  const average = grades.reduce((sum, row) => sum + row.loans * row.rate, 0) / grades.reduce((sum, row) => sum + row.loans, 0);
  const scale = 34;
  return (
    <Frame
      title={props.chartTitle}
      source={props.chartSource}
      note={`The dashed line marks the portfolio average, ${average.toFixed(1)}%.`}
      table={<Table head={["Grade", "Loans", "Charged off"]} rows={grades.map((row) => [row.grade, count(row.loans), `${row.rate.toFixed(1)}%`])} />}
    >
      <div className="relative">
        <span aria-hidden className="absolute inset-x-0 border-t-2 border-dashed border-ink" style={{ bottom: `${(average / scale) * 14}rem` }} />
        <ol className="relative flex h-56 items-end gap-1 sm:gap-3" aria-label="Charge-off rate by loan grade">
          {grades.map((row) => (
            <li key={row.grade} className="flex h-full min-w-0 flex-1 flex-col justify-end text-center">
              <span className="type-data mx-auto bg-paper text-[0.8rem] font-semibold sm:px-1 sm:text-[0.95rem]"><span className="sr-only">Grade {row.grade}: </span>{row.rate.toFixed(1)}%</span>
              <span aria-hidden className={`bar mt-1 rounded-t ${row.grade === "G" ? "bg-mark" : "bg-context"}`} style={{ height: `${(row.rate / scale) * 100}%` }} />
            </li>
          ))}
        </ol>
      </div>
      <div aria-hidden className="type-data mt-1 flex gap-1 border-t border-ink pt-1 text-center font-semibold sm:gap-3">
        {grades.map((row) => <span key={row.grade} className="flex-1">{row.grade}</span>)}
      </div>
    </Frame>
  );
}

function RegionChart(props: Pick<Project, "chartTitle" | "chartSource">) {
  const regions = data.salesRegions;
  const maxSales = Math.max(...regions.map((row) => row.sales));
  const cell = (value: string, width: number, hot: boolean) => (
    <span className="min-w-0">
      <span className="type-data block text-[0.95rem] font-semibold leading-tight">{value}</span>
      <span aria-hidden className={`bar mt-1 block h-4 rounded-r ${hot ? "bg-mark" : "bg-context"}`} style={{ width: `${width}%` }} />
    </span>
  );
  return (
    <Frame
      title={props.chartTitle}
      source={props.chartSource}
      table={<Table head={["Region", "Sales", "Margin"]} rows={regions.map((row) => [row.region, money(row.sales), `${row.margin}%`])} />}
    >
      <div aria-hidden className="grid grid-cols-[4.5rem_1fr_1fr] gap-x-4 text-[0.95rem] text-muted"><span /><span>Sales</span><span>Profit margin</span></div>
      <ul className="mt-2 space-y-4">
        {regions.map((row) => (
          <li key={row.region} className="grid grid-cols-[4.5rem_1fr_1fr] items-end gap-x-4">
            <span className="font-semibold leading-none">{row.region}</span>
            {cell(money(row.sales), (row.sales / maxSales) * 100, false)}
            {cell(`${row.margin}%`, (row.margin / 40) * 100, row.region === "South")}
          </li>
        ))}
      </ul>
    </Frame>
  );
}

function HourChart(props: Pick<Project, "chartTitle" | "chartSource">) {
  const { hours, days, total, shown } = data.pizzaHours;
  const max = Math.max(...days.flatMap((day) => day.orders));
  const label = (hour: number) => `${hour % 12 || 12}${hour < 12 ? "am" : "pm"}`;
  return (
    <Frame
      title={props.chartTitle}
      source={props.chartSource}
      note={`Darker means more orders. ${total - shown} of ${count(total)} orders fall outside 11 am to 11 pm and are not shown.`}
      table={<Table head={["Day", ...hours.map(label)]} rows={days.map((day) => [day.day, ...day.orders])} />}
    >
      <div role="img" aria-label={`Heatmap: lunch from 12 to 2 pm is busiest Monday to Friday, evenings are busiest on Friday and Saturday, and the peak is Thursday at 1 pm with ${max} orders.`}>
        <div className="grid gap-0.5" style={{ gridTemplateColumns: `2.6rem repeat(${hours.length}, minmax(0, 1fr))` }}>
          {days.flatMap((day) => [
            <span key={day.day} className="type-data self-center text-[0.95rem]">{day.day.slice(0, 3)}</span>,
            ...day.orders.map((orders, i) => (
              <span
                key={`${day.day}-${hours[i]}`}
                title={`${day.day}, ${label(hours[i])}: ${orders} orders`}
                className={`heat-cell type-data grid h-8 place-items-center rounded-[2px] text-xs font-bold text-accent-ink ${orders === max ? "outline-2 -outline-offset-1 outline-ink" : ""}`}
                style={{ background: `color-mix(in oklab, var(--accent) ${Math.round((orders / max) * 100)}%, var(--context-soft))` }}
              >
                {orders === max ? orders : null}
              </span>
            )),
          ])}
          <span />
          {hours.map((hour, i) => <span key={hour} className="type-data pt-1 text-center text-xs text-muted">{i % 2 ? "" : label(hour)}</span>)}
        </div>
      </div>
    </Frame>
  );
}

function DayChart(props: Pick<Project, "chartTitle" | "chartSource">) {
  return (
    <Frame
      title={props.chartTitle}
      source={props.chartSource}
      table={<Table head={["Day", "Days in June", "Total", "Average per day"]} rows={data.uberWeekdays.map((row) => [row.day, row.days, count(row.total), count(row.perDay)])} />}
    >
      <WeekdayChart rows={data.uberWeekdays} />
    </Frame>
  );
}

const charts = { wwi: LossChart, finsight: LedgerChart, uber: DayChart, bank: GradeChart, sales: RegionChart, pizza: HourChart };

export function FindingChart({ project }: { project: Project }) {
  const Chart = charts[project.chart];
  return <Chart chartTitle={project.chartTitle} chartSource={project.chartSource} />;
}

/** Wide World Importers billed value by month: the second chart of the flagship case study. */
export function MonthlyRevenueChart({ source }: { source: Project["chartSource"] }) {
  const rows = data.wwiMonthly;
  const width = 900;
  const height = 260;
  const max = 6_000_000;
  const x = (index: number) => (index / (rows.length - 1)) * width;
  const y = (value: number) => height - (value / max) * height;
  const name = (value: string) => new Date(`${value}-15T00:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
  const millions = (value: number) => `$${(value / 1e6).toFixed(2)}M`;
  const peak = rows.reduce((best, row, index) => (row.net > rows[best].net ? index : best), 0);
  const years = rows.flatMap((row, index) => (row.month.endsWith("-01") ? [{ index, year: row.month.slice(0, 4) }] : []));
  return (
    <Frame
      title="Net revenue by month, January 2013 to May 2016"
      source={source}
      note={`The peak is ${name(rows[peak].month)}, at ${millions(rows[peak].net)}. 2016 stops at the end of May, so it is never compared with a full year.`}
      table={<Table head={["Month", "Net revenue"]} rows={rows.map((row) => [name(row.month), money(row.net)])} />}
    >
      <div className="relative pl-10">
        {[0, 2, 4, 6].map((tick) => (
          <span key={tick} aria-hidden className="type-data absolute left-0 -translate-y-1/2 text-[0.95rem] text-muted" style={{ top: `${(1 - (tick * 1e6) / max) * 100}%` }}>${tick}M</span>
        ))}
        <svg viewBox={`0 0 ${width} ${height}`} preserveAspectRatio="none" className="block h-56 w-full overflow-visible" role="img" aria-label={`Line chart. Net revenue starts at ${millions(rows[0].net)} in January 2013, peaks at ${millions(rows[peak].net)} in ${name(rows[peak].month)}, and ends at ${millions(rows[rows.length - 1].net)} in May 2016.`}>
          {[0, 2, 4, 6].map((tick) => <line key={tick} x1="0" x2={width} y1={y(tick * 1e6)} y2={y(tick * 1e6)} className={tick ? "stroke-line" : "stroke-ink"} vectorEffect="non-scaling-stroke" />)}
          <polyline fill="none" className="stroke-context" strokeWidth="2.5" strokeLinejoin="round" vectorEffect="non-scaling-stroke" points={rows.map((row, index) => `${x(index)},${y(row.net)}`).join(" ")} />
          {rows.map((row, index) => (
            <rect key={row.month} x={x(index) - width / rows.length / 2} y="0" width={width / rows.length} height={height} fill="transparent"><title>{`${name(row.month)}: ${millions(row.net)}`}</title></rect>
          ))}
        </svg>
        <span aria-hidden className="absolute right-0 bottom-0 left-10 top-0">
          <span className="swatch absolute size-3 -translate-1/2 rounded-full bg-mark ring-2 ring-paper" style={{ left: `${(peak / (rows.length - 1)) * 100}%`, top: `${(1 - rows[peak].net / max) * 100}%` }} />
        </span>
      </div>
      <div aria-hidden className="relative ml-10 mt-2 h-6 text-[0.95rem] text-muted">
        {years.map(({ index, year }) => <span key={year} className="type-data absolute" style={{ left: `${(index / (rows.length - 1)) * 100}%` }}>{year}</span>)}
      </div>
    </Frame>
  );
}
