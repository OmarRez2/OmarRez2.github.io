"use client";

import Image from "next/image";
import { useRef, useState, ViewTransition, type MouseEvent } from "react";
import { Maximize2, X } from "lucide-react";
import { openDialog } from "@/lib/dialog";
import type { ReportView } from "@/lib/projects";

type Zoom = "fit" | "actual";

/**
 * Report preview with page buttons and a full-screen viewer. "Actual size" shows
 * the screenshot at its native pixel width inside a scrollable pane, so chart
 * labels stay legible on a phone.
 */
export function DashboardViewer({ slug, title, views }: { slug: string; title: string; views: ReportView[] }) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<Zoom>("fit");
  const dialog = useRef<HTMLDialogElement>(null);
  const view = views[active];
  const alt = `${title} dashboard, ${view.label} page`;

  function open(event: MouseEvent<HTMLElement>) {
    // Phones and small tablets start at native size, where labels are readable.
    setZoom(window.innerWidth < 1024 ? "actual" : "fit");
    openDialog(event, dialog);
  }

  const pageButtons = views.length > 1 ? (
    <div role="group" aria-label="Report page" className="js-only flex gap-2 max-sm:-mx-1 max-sm:overflow-x-auto max-sm:p-1 sm:flex-wrap">
      {views.map((item, index) => (
        <button key={item.src} type="button" aria-pressed={index === active} onClick={() => setActive(index)} className="chip-button shrink-0">{item.label}</button>
      ))}
    </div>
  ) : null;

  return (
    <div>
      <ViewTransition name={`shot-${slug}`} share="morph" default="none">
        <div className="relative overflow-hidden rounded-md border border-line bg-context-soft" style={{ aspectRatio: `${views[0].width} / ${views[0].height}` }}>
          <Image key={view.src} src={view.src} alt={alt} fill preload={active === 0} sizes="(max-width: 1024px) 100vw, 840px" className="object-contain" />
          <button type="button" onClick={open} aria-label={`Expand ${alt}`} aria-haspopup="dialog" className="js-only absolute right-2 bottom-2 inline-flex min-h-11 items-center gap-2 rounded-md border border-studio-text/50 bg-studio px-3.5 text-[0.95rem] font-semibold text-studio-text hover:bg-studio-raised">
            <Maximize2 className="size-4" aria-hidden />Inspect
          </button>
        </div>
      </ViewTransition>
      {pageButtons ? <div className="mt-3">{pageButtons}</div> : null}
      {view.note ? <p className="mt-3 text-[0.95rem] leading-snug text-muted">{view.note}</p> : null}

      <dialog
        ref={dialog}
        aria-label={`${title} dashboard viewer`}
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}
        className="modal fixed inset-0 m-auto h-dvh max-h-none w-full max-w-none overflow-hidden bg-paper p-0 text-ink sm:h-[94dvh] sm:w-[96vw] sm:max-w-[1700px] sm:rounded-lg"
      >
        <div className="flex h-full flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-3 sm:px-5">
            <p className="min-w-0 flex-1 truncate font-semibold">{title}</p>
            <div className="flex items-center gap-2">
              <div role="group" aria-label="Zoom" className="flex gap-1">
                <button type="button" aria-pressed={zoom === "fit"} onClick={() => setZoom("fit")} className="chip-button">Fit</button>
                <button type="button" aria-pressed={zoom === "actual"} onClick={() => setZoom("actual")} className="chip-button">Actual size</button>
              </div>
              <button type="button" onClick={() => dialog.current?.close()} aria-label="Close viewer" className="grid size-11 shrink-0 place-items-center rounded-md hover:bg-context-soft"><X className="size-5" aria-hidden /></button>
            </div>
            {pageButtons ? <div className="w-full">{pageButtons}</div> : null}
          </div>
          <div
            data-testid="viewer-pane"
            role="region"
            tabIndex={0}
            aria-label={zoom === "actual" ? "Dashboard at actual size. Scroll to pan." : "Dashboard fitted to the screen"}
            className={`relative min-h-0 flex-1 ${zoom === "actual" ? "overflow-auto overscroll-contain" : "overflow-hidden"}`}
          >
            {/* Full-resolution files on purpose: the viewer exists to make labels readable. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={view.src}
              src={view.src}
              alt={alt}
              width={view.width}
              height={view.height}
              loading="lazy"
              className={zoom === "fit" ? "absolute inset-0 size-full object-contain p-2" : "block max-w-none"}
              style={zoom === "actual" ? { width: view.width, height: "auto" } : undefined}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-x-6 [@media(max-height:26rem)]:hidden border-t border-line px-3 text-[0.95rem] sm:px-5">
            <p className="py-2 text-muted">{view.note ?? (zoom === "actual" ? "Scroll to pan." : "Choose Actual size to read chart labels.")}</p>
            <a href={view.src} target="_blank" rel="noreferrer" className="link inline-flex min-h-11 items-center">Open full-resolution image</a>
          </div>
        </div>
      </dialog>
    </div>
  );
}
