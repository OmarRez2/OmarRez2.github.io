"use client";

import Image from "next/image";
import { useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { ArrowRight, GraduationCap, Maximize2, X } from "lucide-react";
import { openDialog } from "@/lib/dialog";
import type { Certificate } from "@/lib/profile";

const filters = ["All", "Data and AI", "Development", "Recognition"] as const;

export function CertificateList({ items }: { items: Certificate[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Certificate | null>(null);

  const [filter, setFilter] = useState("All");
  const visible = items.filter((item) => filter === "All" || filter === item.group);

  function view(event: MouseEvent<HTMLAnchorElement>, item: Certificate) {
    // Ctrl, Cmd and Shift clicks, and visitors without JavaScript, open the scan itself.
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    // Render the content first, so the dialog opens with its close button to focus.
    flushSync(() => setActive(item));
    openDialog(event, dialog);
  }

  return (
    <>
      <div role="group" aria-label="Filter credentials" className="js-only flex flex-wrap gap-2">
        {filters.map((name) => (
          <button type="button" className="chip-button" key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>
        ))}
      </div>
      <p role="status" className="sr-only">{`Showing ${visible.length} records: ${filter}`}</p>
      <ul className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((item) => (
          <li id={item.id} key={item.title} className={`credential relative flex flex-col rounded-xl border p-5 target:outline-2 target:outline-offset-4 target:outline-mark ${item.image ? "border-line bg-surface" : "on-studio border-studio bg-studio text-studio-text"}`}>
            {item.image ? (
              <>
                <a href={item.image.original} aria-haspopup="dialog" aria-label={`View ${item.title} certificate`} onClick={(event) => view(event, item)} className="block after:absolute after:inset-0">
                  <span className="relative block aspect-[1.42]">
                    <Image src={item.image.src} alt="" fill sizes="(min-width: 1024px) 390px, (min-width: 640px) 46vw, 92vw" className="object-contain" />
                  </span>
                </a>
                <p className="type-data mt-3 flex min-h-9 items-center justify-between gap-2 text-[0.95rem] text-muted">
                  {item.group} · {item.date}
                  <Maximize2 className="shrink-0 text-link" size={18} aria-hidden />
                </p>
                <h2 className="type-sub mt-1">{item.title}</h2>
                <p className="mt-2 text-base leading-snug text-muted">{item.issuer}</p>
              </>
            ) : (
              <>
                <p className="type-data flex items-center gap-3 text-studio-muted"><GraduationCap aria-hidden /> Training · {item.date}</p>
                <h2 className="type-finding mt-6">{item.title}</h2>
                <p className="mt-3 font-medium leading-snug">{item.issuer}</p>
                <p className="mt-4 mb-6 text-base text-studio-muted">{item.detail}</p>
                {item.project && <Link className="mt-auto inline-flex min-h-11 items-center gap-2 font-semibold text-accent hover:underline" href={`/projects/${item.project}/`}>Graduation project <ArrowRight aria-hidden size={18} /></Link>}
              </>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-8 max-w-[65ch] text-base text-muted">My middle name appears as both Sophy and Sobhy, two spellings of the same Arabic name.</p>

      <dialog ref={dialog} aria-label={active ? `${active.title} certificate` : "Certificate"} onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }} className="modal fixed inset-0 m-auto max-h-[94dvh] w-[min(94vw,62rem)] overflow-auto rounded-lg bg-surface p-0 text-ink">
        {active?.image ? (
          <div className="p-4 sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div><p className="type-sub">{active.title}</p><p className="text-muted">{active.issuer} · {active.date}</p><p className="mt-2 text-base">{active.detail}</p></div>
              <button type="button" aria-label="Close certificate" onClick={() => dialog.current?.close()} className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-context-soft"><X className="size-5" aria-hidden /></button>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={active.image.src} alt={`${active.title} certificate issued by ${active.issuer}`} width={active.image.width} height={active.image.height} className="mx-auto mt-4 h-auto max-h-[68dvh] w-auto max-w-full" />
            <div className="mt-3 flex flex-wrap gap-x-6">
              <a href={active.image.original} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center">
                {active.image.original.endsWith(".pdf") ? "Open the original PDF" : "Open the original scan"}
              </a>
              {active.report && <a href={active.report} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center">View my 2026 impact report</a>}
            </div>
          </div>
        ) : null}
      </dialog>
    </>
  );
}
