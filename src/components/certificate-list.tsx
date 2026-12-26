"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, GalleryHorizontal, GraduationCap, LayoutGrid, Maximize2, Pause, Play, X } from "lucide-react";
import { openDialog } from "@/lib/dialog";
import type { Certificate } from "@/lib/profile";

const filters = ["All", "Data and AI", "Development", "Recognition"] as const;

function useGallery(filter: string, grid: boolean) {
  const rail = useRef<HTMLUListElement>(null);
  const direction = useRef(1);
  const [playing, setPlaying] = useState<boolean | null>(null);
  const [hovered, setHovered] = useState(false);
  const [inView, setInView] = useState(false);
  const [overflow, setOverflow] = useState(true);

  useEffect(() => {
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => setPlaying(false);
    motion.addEventListener("change", stop);
    window.addEventListener("hashchange", stop);
    return () => {
      motion.removeEventListener("change", stop);
      window.removeEventListener("hashchange", stop);
    };
  }, []);

  useEffect(() => {
    if (grid) return;
    const list = rail.current!;
    const resize = new ResizeObserver(() => setOverflow(list.scrollWidth > list.clientWidth));
    const visibility = new IntersectionObserver(([entry]) => {
      setInView(entry.isIntersecting);
      // Keep a linked certificate in place when arriving from About.
      const autoplay = !location.hash && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      setPlaying((previous) => previous ?? autoplay);
    });
    resize.observe(list);
    visibility.observe(list);
    return () => {
      resize.disconnect();
      visibility.disconnect();
    };
  }, [filter, grid]);

  useEffect(() => {
    if (grid || !playing || hovered || !inView || !overflow) return;
    const list = rail.current!;
    const first = list.children[0] as HTMLElement;
    const second = list.children[1] as HTMLElement;
    if (!second) return;
    // Keep fractional pixels across frames. Browsers can round each scrollLeft write.
    let position = list.scrollLeft;
    let last = performance.now();
    let frame: number;
    function advance(now: number) {
      const end = list.scrollWidth - list.clientWidth;
      const elapsed = Math.max(0, Math.min(now - last, 64));
      last = now;
      // Drift slowly while a full scan is aligned, then glide to the next one.
      const stride = second.offsetLeft - first.offsetLeft;
      const phase = (position % stride) / stride;
      const distance = Math.min(phase, 1 - phase, (end - position) / stride);
      const speed = 7 + 190 * Math.sin(Math.PI * distance) ** 2;
      position += direction.current * speed * elapsed / 1000;
      if (position >= end || position <= 0) direction.current = position >= end ? -1 : 1;
      position = Math.max(0, Math.min(position, end));
      list.scrollLeft = position;
      frame = requestAnimationFrame(advance);
    }
    frame = requestAnimationFrame(advance);
    return () => cancelAnimationFrame(frame);
  }, [filter, grid, playing, hovered, inView, overflow]);

  function step(by: number) {
    const list = rail.current!;
    setPlaying(false);
    const end = list.scrollWidth - list.clientWidth;
    const start = (list.children[0] as HTMLElement).offsetLeft;
    const cards = Array.from(list.children, (card) => (card as HTMLElement).offsetLeft - start);
    const position = list.scrollLeft;
    const wrap = by > 0 ? position >= end - 1 : position <= 1;
    const next = cards.find((x) => x > position + 1) ?? end;
    const previous = cards.reverse().find((x) => x < position - 1) ?? 0;
    const left = wrap ? (by > 0 ? 0 : end) : (by > 0 ? next : previous);
    const instant = wrap || matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ left, behavior: instant ? "instant" : "smooth" });
  }

  return { rail, overflow, playing, setPlaying, setHovered, step };
}

export function CertificateList({ items }: { items: Certificate[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [active, setActive] = useState<Certificate | null>(null);

  const [filter, setFilter] = useState("All");
  const [grid, setGrid] = useState(false);
  const { rail, overflow, playing, setPlaying, setHovered, step } = useGallery(filter, grid);
  const visible = items.filter((item) => filter === "All" || filter === item.group);
  const training = visible.filter((item) => !item.image);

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
      <div className="js-only flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label="Filter credentials" className="certificate-filters flex flex-wrap gap-2">
          {filters.map((name) => (
            <button type="button" className="chip-button" key={name} aria-pressed={filter === name} onClick={() => setFilter(name)}>{name}</button>
          ))}
        </div>
        <div role="group" aria-label="Certificate views" className="flex flex-wrap items-center gap-2 max-lg:grow">
          {!grid && overflow && (
            <>
              <button type="button" className="gallery-control" aria-label="Previous certificate" onClick={() => step(-1)}><ChevronLeft size={21} aria-hidden /></button>
              <button type="button" className="gallery-control gallery-play" aria-label={playing ? "Pause gallery" : "Play gallery"} onClick={() => setPlaying(!playing)}>
                {playing ? <Pause size={17} fill="currentColor" aria-hidden /> : <Play size={17} fill="currentColor" aria-hidden />}
                {playing ? "Pause" : "Play"}
              </button>
              <button type="button" className="gallery-control" aria-label="Next certificate" onClick={() => step(1)}><ChevronRight size={21} aria-hidden /></button>
            </>
          )}
          <button type="button" className="gallery-control ml-auto sm:ml-2" onClick={() => setGrid(!grid)}>
            {grid ? <GalleryHorizontal size={18} aria-hidden /> : <LayoutGrid size={18} aria-hidden />}
            {grid ? "Gallery view" : "Grid view"}
          </button>
        </div>
      </div>
      <p role="status" className="sr-only">{`Showing ${visible.length} records: ${filter}`}</p>
      <ul
        ref={rail}
        key={filter}
        aria-label="Certificates"
        className={`mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${grid ? "" : "certificate-rail"}`}
        onPointerEnter={(event) => setHovered(event.pointerType === "mouse")}
        onPointerLeave={() => setHovered(false)}
        onPointerDown={({ currentTarget }) => {
          setPlaying(false);
          // A touch can also interrupt a smooth step between adjacent certificates.
          currentTarget.scrollTo({ left: currentTarget.scrollLeft, behavior: "instant" });
        }}
        onFocus={(event) => {
          setPlaying(false);
          if (!grid && event.target.matches(":focus-visible")) {
            event.target.closest("li")?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" });
          }
        }}
        onWheel={(event) => { if (event.deltaX || event.shiftKey) setPlaying(false); }}
      >
        {visible.map((item) => item.image && (
          <li id={item.id} key={item.title} className="credential relative flex flex-col rounded-xl border border-line bg-surface p-4 target:outline-2 target:outline-offset-4 target:outline-mark sm:p-5">
            <a href={item.image.original} aria-haspopup="dialog" aria-label={`View ${item.title} certificate`} onClick={(event) => view(event, item)} className="block after:absolute after:inset-0">
              <span className="relative block aspect-[1.42]">
                <Image src={item.image.src} alt="" fill sizes="(min-width: 640px) 450px, 86vw" className="object-contain" />
              </span>
            </a>
            <p className="type-data mt-3 flex min-h-9 items-center justify-between gap-2 text-[0.95rem] text-muted">
              {item.group} · {item.date}
              <Maximize2 className="shrink-0 text-link" size={18} aria-hidden />
            </p>
            <h2 className="type-sub mt-1">{item.title}</h2>
            <p className="mt-2 text-base leading-snug text-muted">{item.issuer}</p>
          </li>
        ))}
      </ul>
      {training.map((item) => (
        <article key={item.title} className="credential on-studio mt-7 grid items-center gap-5 rounded-xl bg-studio p-6 text-studio-text lg:grid-cols-2 lg:gap-12 lg:p-9">
          <div>
            <p className="type-data flex items-center gap-3 text-studio-muted"><GraduationCap className="text-accent" aria-hidden /> Training · {item.date}</p>
            <h2 className="type-finding mt-3">{item.title}</h2>
            <p className="mt-3 font-medium leading-snug">{item.issuer}</p>
          </div>
          <div>
            <p className="text-base text-studio-muted">{item.detail}</p>
            {item.project && <Link className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold text-accent hover:underline" href={`/projects/${item.project}/`}>Graduation project <ArrowRight aria-hidden size={18} /></Link>}
          </div>
        </article>
      ))}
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
