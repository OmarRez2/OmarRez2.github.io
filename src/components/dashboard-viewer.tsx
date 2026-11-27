"use client";

import Image from "next/image";
import { useRef, useState, ViewTransition } from "react";
import { ExternalLink, Maximize2, Minimize2, ScanSearch, X } from "lucide-react";
import type { ReportView } from "@/lib/portfolio-data";
import { cn } from "@/lib/utils";

type Zoom = "fit" | "actual";

/**
 * Inline dashboard preview with report-page tabs and a full-screen viewer.
 * "Actual size" shows the screenshot at its native pixel width inside a
 * scrollable pane, so chart labels stay legible on a phone.
 */
export function DashboardViewer({
  slug,
  title,
  views,
  preload = false,
}: {
  slug: string;
  title: string;
  views: ReportView[];
  preload?: boolean;
}) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState<Zoom>("fit");
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const view = views[active];
  const first = views[0];
  const alt = (v: ReportView) => `${title} dashboard, ${v.label} page`;

  function open() {
    // Phones and small tablets start at native size, where labels are readable.
    setZoom(window.innerWidth < 1024 ? "actual" : "fit");
    dialog.current?.showModal();
  }
  function isOutside(event: React.PointerEvent<HTMLDialogElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
  }

  const pageButtons = (size: "sm" | "md") =>
    views.length > 1 ? (
      <div role="group" aria-label="Report page" className="flex flex-wrap gap-1.5">
        {views.map((item, index) => (
          <button
            key={item.src}
            type="button"
            aria-pressed={index === active}
            onClick={() => setActive(index)}
            className={cn(
              "rounded-full border font-semibold transition-colors",
              size === "sm" ? "px-3 py-1.5 text-xs" : "min-h-10 px-3.5 py-2 text-xs sm:text-sm",
              index === active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
            )}
          >
            {item.label}
          </button>
        ))}
      </div>
    ) : null;

  return (
    <div>
      {views.length > 1 ? <div className="mb-3">{pageButtons("md")}</div> : null}
      <ViewTransition name={`shot-${slug}`} share="morph" default="none">
        <div
          className="relative overflow-hidden rounded-2xl border border-border/70 bg-muted/40"
          style={{ aspectRatio: `${first.width} / ${first.height}` }}
        >
          <Image
            key={view.src}
            src={view.src}
            alt={alt(view)}
            fill
            preload={preload && active === 0}
            sizes="(max-width: 1280px) 100vw, 1216px"
            className="view-swap object-contain"
          />
          <button
            type="button"
            onClick={open}
            aria-label={`Expand ${alt(view)}`}
            aria-haspopup="dialog"
            className="absolute right-3 top-3 flex min-h-10 items-center gap-2 rounded-full border border-border bg-background/95 px-3.5 py-2 text-xs font-semibold shadow-sm transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <ScanSearch className="size-4" aria-hidden />
            Inspect
          </button>
        </div>
      </ViewTransition>
      <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span>
          {views.length > 1 ? `Page ${active + 1} of ${views.length}: ` : ""}
          {view.label}
        </span>
        <a href={view.src} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline">
          View original image <ExternalLink className="size-3.5" aria-hidden />
        </a>
      </p>

      <dialog
        ref={dialog}
        aria-label={`${title} dashboard viewer`}
        onClose={() => setZoom("fit")}
        onPointerDown={(event) => { pressedOutside.current = isOutside(event); }}
        onPointerUp={(event) => {
          if (pressedOutside.current && isOutside(event)) dialog.current?.close();
          pressedOutside.current = false;
        }}
        className="viewer-dialog fixed inset-0 m-auto h-[92dvh] max-h-[92dvh] w-[calc(100%-1rem)] max-w-[1600px] overflow-hidden rounded-2xl border border-border bg-background p-0 text-foreground shadow-2xl backdrop:bg-black/75 sm:w-[calc(100%-3rem)]"
      >
        <div className="flex h-full flex-col">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/70 p-3 sm:px-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{title}</p>
              <p className="text-xs text-muted-foreground">{view.label}</p>
            </div>
            <div className="flex items-center gap-1.5">
              <div role="group" aria-label="Zoom" className="flex rounded-full border border-border p-0.5">
                <button type="button" aria-pressed={zoom === "fit"} onClick={() => setZoom("fit")} className={cn("flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold", zoom === "fit" ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
                  <Minimize2 className="size-3.5" aria-hidden />Fit
                </button>
                <button type="button" aria-pressed={zoom === "actual"} onClick={() => setZoom("actual")} className={cn("flex min-h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold", zoom === "actual" ? "bg-primary text-primary-foreground" : "text-muted-foreground")}>
                  <Maximize2 className="size-3.5" aria-hidden />Actual size
                </button>
              </div>
              <button type="button" onClick={() => dialog.current?.close()} aria-label="Close viewer" className="grid size-10 shrink-0 place-items-center rounded-full hover:bg-muted">
                <X className="size-5" />
              </button>
            </div>
            {views.length > 1 ? <div className="w-full">{pageButtons("sm")}</div> : null}
          </div>

          <div
            data-testid="viewer-pane"
            role="region"
            tabIndex={0}
            aria-label={zoom === "actual" ? "Dashboard at actual size. Scroll to pan." : "Dashboard fitted to screen"}
            className={cn("relative min-h-0 flex-1 bg-muted/30", zoom === "actual" ? "overflow-auto overscroll-contain" : "overflow-hidden")}
          >
            {zoom === "fit" ? (
              <Image key={`fit-${view.src}`} src={view.src} alt={alt(view)} fill sizes="100vw" className="view-swap object-contain p-2" />
            ) : (
              <Image
                key={`actual-${view.src}`}
                src={view.src}
                alt={alt(view)}
                width={view.width}
                height={view.height}
                sizes={`${view.width}px`}
                className="view-swap block max-w-none"
                style={{ width: view.width, height: "auto" }}
              />
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-4 border-t border-border/70 px-3 sm:px-4">
            <p className="py-2 text-xs text-muted-foreground">
              {zoom === "actual" ? "Original resolution. Drag or scroll to pan." : "Choose Actual size to read chart labels."}
            </p>
            <a href={view.src} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">
              Open full-resolution image in a new tab
            </a>
          </div>
        </div>
      </dialog>
    </div>
  );
}
